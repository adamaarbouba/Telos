import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { matchPath, useLocation } from "react-router-dom";
import gsap from "gsap";
import { api } from "../api";
import { reduced } from "./motion";
import BotText, { TRACK } from "./chat/BotText";

const KEY = "telos-chat";
const MAX = 500;
const MIN = 2;
const SUGGESTIONS = [
  { label: "What does EN_STOCK mean?", ask: "What does EN_STOCK mean?" },
  { label: "Explain the delivery steps", ask: "Explain the delivery steps" },
  { label: "Where is my parcel?", hint: true },
  { label: "What is a livreur?", ask: "What does a livreur do?" },
];

const time = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const uid = () => Math.random().toString(36).slice(2, 9);

function load() {
  try {
    const list = JSON.parse(sessionStorage.getItem(KEY)) || [];
    // a request cut by a reload can never finish
    return list.map((m) => (m.status === "sending" ? { ...m, status: "error", error: "This did not go through." } : m));
  } catch {
    return [];
  }
}

function friendly(message) {
  if (/429|too many|trop|rate|limit/i.test(message)) return "Slow down a little, the desk is busy. Try again in a minute.";
  return message || "The front desk could not answer. Try again.";
}

function Icon({ name }) {
  const paths = {
    chat: "M4 5h16v11H9l-5 4V5z",
    close: "M6 6l12 12M18 6L6 18",
    send: "M4 12l16-8-6 16-3-7-7-1z",
    copy: "M9 9h10v11H9zM5 4h10v3",
    check: "M5 12.5l4.5 4.5L19 7.5",
    plus: "M12 5v14M5 12h14",
    down: "M6 10l6 6 6-6",
  };
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export default function ChatWidget() {
  const { pathname } = useLocation();
  const routeNumber = matchPath("/suivi/:numero", pathname)?.params.numero?.toUpperCase() || null;

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [messages, setMessages] = useState(load);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [dismissed, setDismissed] = useState(null);
  const [copied, setCopied] = useState(null);
  const [newBelow, setNewBelow] = useState(false);
  const [typingId, setTypingId] = useState(null);
  const [ping, setPing] = useState(false);

  const launcher = useRef(null);
  const panel = useRef(null);
  const list = useRef(null);
  const area = useRef(null);
  const stick = useRef(true);
  const msgsRef = useRef(messages);
  msgsRef.current = messages;
  const ctxRef = useRef(null);

  const context = routeNumber && dismissed !== routeNumber ? routeNumber : null;
  ctxRef.current = context;

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(messages.slice(-60))); } catch { /* storage may be blocked */ }
  }, [messages]);

  // one soft ping on the launcher, once per session
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("telos-chat-ping"); sessionStorage.setItem("telos-chat-ping", "1"); } catch { /* ignore */ }
    if (seen || reduced()) return;
    const t = setTimeout(() => setPing(true), 2500);
    const o = setTimeout(() => setPing(false), 6500);
    return () => { clearTimeout(t); clearTimeout(o); };
  }, []);

  /* ---------- open and close ---------- */
  const openPanel = useCallback(() => { setMounted(true); setOpen(true); setPing(false); }, []);
  const closePanel = useCallback(() => {
    setOpen(false);
    const el = panel.current;
    const done = () => { setMounted(false); launcher.current?.focus(); };
    if (!el || reduced()) return done();
    const mobile = window.matchMedia("(max-width: 640px)").matches;
    gsap.to(el, mobile ? { yPercent: 100, duration: 0.3, ease: "power2.in", onComplete: done } : { scale: 0.92, y: 12, opacity: 0, duration: 0.24, ease: "power2.in", onComplete: done });
  }, []);

  useLayoutEffect(() => {
    if (!mounted || !open || !panel.current) return;
    const mobile = window.matchMedia("(max-width: 640px)").matches;
    if (!reduced()) {
      gsap.fromTo(panel.current,
        mobile ? { yPercent: 100, opacity: 1 } : { scale: 0.86, y: 18, opacity: 0, transformOrigin: "100% 100%" },
        { yPercent: 0, scale: 1, y: 0, opacity: 1, duration: 0.5, ease: "power3.out" });
      gsap.from(panel.current.querySelectorAll(".chat-greet > *, .chat-chip-row > *"), { y: 10, opacity: 0, duration: 0.5, stagger: 0.05, delay: 0.15, ease: "power2.out" });
    }
    area.current?.focus({ preventScroll: true });
    stick.current = true;
    scrollDown(false);
  }, [mounted, open]);

  useEffect(() => {
    if (!open) return;
    const esc = (e) => { if (e.key === "Escape") closePanel(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open, closePanel]);

  /* ---------- scrolling ---------- */
  function scrollDown(smooth = true) {
    const el = list.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth && !reduced() ? "smooth" : "auto" });
    setNewBelow(false);
  }
  const onScroll = () => {
    const el = list.current;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    stick.current = near;
    if (near) setNewBelow(false);
  };
  useEffect(() => {
    if (!open) return;
    if (stick.current) scrollDown(); else setNewBelow(true);
  }, [messages.length, busy]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!busy && open) area.current?.focus({ preventScroll: true }); }, [busy, open]);
  const followTyping = useCallback(() => { if (stick.current) scrollDown(false); }, []);

  /* ---------- composer ---------- */
  const grow = () => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 118) + "px";
  };
  useLayoutEffect(grow, [draft, mounted]);

  /* ---------- sending ---------- */
  const ask = useCallback(async (question, existingId) => {
    const q = question.trim();
    if (q.length < MIN || q.length > MAX) return;
    const found = q.match(TRACK)?.[0]?.toUpperCase() || ctxRef.current;
    const id = existingId || uid();
    setMessages((m) =>
      existingId
        ? m.map((x) => (x.id === id ? { ...x, status: "sending", error: null } : x))
        : [...m, { id, role: "user", text: q, at: Date.now(), status: "sending" }]
    );
    setBusy(true);
    stick.current = true;
    try {
      const data = await api("/chatbot/messages", { method: "POST", body: { question: q, ...(found ? { numero_suivi: found } : {}) } });
      const rid = uid();
      setMessages((m) => [
        ...m.map((x) => (x.id === id ? { ...x, status: "sent" } : x)),
        { id: rid, role: "bot", text: data.reponse || "I have nothing to add.", at: Date.now() },
      ]);
      if (!reduced()) setTypingId(rid);
    } catch (e) {
      setMessages((m) => m.map((x) => (x.id === id ? { ...x, status: "error", error: friendly(e.message) } : x)));
    } finally {
      setBusy(false);
    }
  }, []);

  const submit = () => {
    if (busy || draft.trim().length < MIN) return;
    const q = draft;
    setDraft("");
    ask(q);
  };

  useEffect(() => {
    const onEvent = (e) => {
      const { open: wantOpen = true, question } = e.detail || {};
      if (wantOpen) openPanel();
      if (question) setTimeout(() => ask(question), 250);
    };
    window.addEventListener("telos:chat", onEvent);
    return () => window.removeEventListener("telos:chat", onEvent);
  }, [ask, openPanel]);

  const copy = async (m) => {
    try { await navigator.clipboard.writeText(m.text); } catch { /* clipboard may be blocked */ }
    setCopied(m.id);
    setTimeout(() => setCopied(null), 1400);
  };

  const clear = () => { setMessages([]); setTypingId(null); setDraft(""); area.current?.focus(); };
  const chip = (s) => {
    if (s.hint) {
      setDraft("My parcel is SL-2026-");
      requestAnimationFrame(() => { area.current?.focus(); const n = area.current.value.length; area.current.setSelectionRange(n, n); });
    } else ask(s.ask);
  };

  const left = MAX - draft.length;
  const hasDraft = draft.trim().length >= MIN;
  // group consecutive messages of one author
  const rows = messages.map((m, i) => ({ ...m, first: messages[i - 1]?.role !== m.role, last: messages[i + 1]?.role !== m.role }));

  return (
    <>
      <button
        ref={launcher}
        type="button"
        className={`chat-launcher${open ? " is-away" : ""}${ping ? " is-ping" : ""}`}
        onClick={openPanel}
        aria-label="Open the front desk chat"
        aria-expanded={open}
        aria-controls="chat-panel"
        tabIndex={open ? -1 : 0}
      >
        <span className="chat-launcher-mark"><Icon name="chat" /></span>
        <span className="chat-launcher-label">Ask the front desk</span>
      </button>

      {mounted && (
        <section ref={panel} id="chat-panel" className="chat-panel" role="dialog" aria-label="Front desk chat">
          <header className="chat-head">
            <div className="chat-head-title">
              <span className="chat-title">Front desk</span>
              <span className="chat-online"><i aria-hidden="true" /> Online</span>
            </div>
            <button type="button" className="chat-hbtn" onClick={clear} disabled={!messages.length} title="Start a new chat">
              <Icon name="plus" /><span>New chat</span>
            </button>
            <button type="button" className="chat-hbtn chat-close" onClick={closePanel} aria-label="Close chat (Esc)">
              <Icon name="close" />
            </button>
          </header>

          <div className="chat-body">
            <div ref={list} className="chat-list" onScroll={onScroll} aria-live="polite" aria-relevant="additions text" role="log">
              {!messages.length ? (
                <div className="chat-empty">
                  <div className="chat-greet">
                    <p className="chat-hello">Hello, <span>I am the front desk.</span></p>
                    <p>Ask me how a parcel moves, what a status means, or paste a tracking number.</p>
                  </div>
                  <div className="chat-chip-row">
                    {SUGGESTIONS.map((s) => (
                      <button key={s.label} type="button" className="chat-suggest" onClick={() => chip(s)}>{s.label}</button>
                    ))}
                  </div>
                  <p className="chat-privacy">I never see names, phones or addresses.</p>
                </div>
              ) : (
                <>
                  <p className="chat-note">Each question is answered on its own. I do not remember the last one.</p>
                  {rows.map((m) =>
                    m.role === "bot" ? (
                      <div key={m.id} className={`chat-row bot${m.first ? " first" : ""}${m.last ? " last" : ""}`}>
                        <div className="chat-slip">
                          <p>
                            <BotText text={m.text} type={typingId === m.id} onTick={followTyping} onDone={() => { setTypingId(null); followTyping(); }} onNavigate={() => { if (window.matchMedia("(max-width: 640px)").matches) closePanel(); }} />
                          </p>
                          <div className="chat-slip-foot">
                            <span>{time(m.at)}</span>
                            <button type="button" className="chat-copy" onClick={() => copy(m)} aria-label="Copy answer">
                              <Icon name={copied === m.id ? "check" : "copy"} />
                              <span>{copied === m.id ? "Copied" : "Copy"}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div key={m.id} className={`chat-row user${m.first ? " first" : ""}${m.last ? " last" : ""}`}>
                        <div className={`chat-mine${m.status === "error" ? " is-error" : ""}`}>
                          <p>{m.text}</p>
                          <div className="chat-mine-foot">
                            <span>{time(m.at)}</span>
                            {m.status === "sent" && <span className="chat-tick" title="Delivered" aria-label="Delivered"><Icon name="check" /></span>}
                            {m.status === "sending" && <span className="chat-sending">sending</span>}
                          </div>
                        </div>
                        {m.status === "error" && (
                          <div className="chat-fail" role="alert">
                            <span>{m.error}</span>
                            <button type="button" onClick={() => ask(m.text, m.id)} disabled={busy}>Retry</button>
                          </div>
                        )}
                      </div>
                    )
                  )}
                  {busy && (
                    <div className="chat-row bot first last">
                      <div className="chat-slip chat-typing" role="status" aria-label="The front desk is typing">
                        <i /><i /><i />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
            {newBelow && (
              <button type="button" className="chat-jump" onClick={() => { stick.current = true; scrollDown(); }}>
                <Icon name="down" /> New message
              </button>
            )}
          </div>

          <footer className="chat-foot">
            {context && (
              <div className="chat-context">
                <span className="chat-context-chip">
                  Parcel {context}
                  <button type="button" onClick={() => setDismissed(context)} aria-label={`Remove parcel ${context} from the context`}>
                    <Icon name="close" />
                  </button>
                </span>
              </div>
            )}
            <div className="chat-composer">
              <label htmlFor="chat-input" className="sr-only">Your question</label>
              <textarea
                id="chat-input"
                ref={area}
                rows={1}
                value={draft}
                maxLength={MAX}
                disabled={busy}
                placeholder={busy ? "Waiting for the desk..." : "Type your question"}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
                }}
              />
              <button type="button" className="chat-send" onClick={submit} disabled={busy || !hasDraft} aria-label="Send">
                <Icon name="send" />
              </button>
            </div>
            <div className="chat-meta">
              <span>Enter to send, Shift+Enter for a new line</span>
              {left <= 80 && <span className={`chat-count${left <= 20 ? " warn" : ""}`}>{left}</span>}
            </div>
          </footer>
        </section>
      )}
    </>
  );
}
