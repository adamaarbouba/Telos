import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { matchPath, useLocation } from "react-router-dom";
import { api } from "../api";
import { reduced } from "./motion";
import BotText, { TRACK } from "./chat/BotText";
import Ico from "./Icon";
import { useI18n, translate } from "../i18n";

const KEY = "telos-chat";
const MAX = 500;
const MIN = 2;
const SUGGESTIONS = [["chat.suggestWhere", "chat.suggestWhere"], ["chat.suggestStatus", "chat.suggestStatus"], ["chat.suggestHow", "chat.suggestHowQuestion"]]; // [label key, question key]
const keyFor = (lang) => `${KEY}-${lang}`; // one thread per language, so the two never mix
const uid = () => Math.random().toString(36).slice(2, 9);

function load(lang) {
  try {
    const list = JSON.parse(sessionStorage.getItem(keyFor(lang))) || [];
    // a request cut by a reload can never finish
    return list.map((m) => (m.status === "sending" ? { ...m, status: "error", error: translate("chat.notSent", undefined, lang) } : m));
  } catch {
    return [];
  }
}

function friendly(message, lang) {
  if (/429|too many|trop|rate|limit/i.test(message)) return translate("chat.busy", undefined, lang);
  return message || translate("chat.failed", undefined, lang);
}

const CHAT_ICON = { plus: "new-chat", down: "arrow-down" };
function Icon({ name, size = 18 }) {
  return <Ico name={CHAT_ICON[name] ?? name} size={size} />;
}

export default function ChatWidget() {
  const { pathname } = useLocation();
  const { t, lang, fmtDate } = useI18n();
  const langRef = useRef(lang);
  langRef.current = lang;
  const time = (at) => fmtDate(at, { hour: "2-digit", minute: "2-digit" });
  const routeNumber = matchPath("/suivi/:numero", pathname)?.params.numero?.toUpperCase() || null;

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  // the thread belongs to a language: switching language swaps to that language's own thread
  const [thread, setThread] = useState(() => ({ lang, messages: load(lang) }));
  if (thread.lang !== lang) setThread({ lang, messages: load(lang) });
  const messages = thread.messages;
  const setMessages = useCallback((fn) => setThread((s) => (s.lang !== langRef.current ? s : { ...s, messages: typeof fn === "function" ? fn(s.messages) : fn })), []);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [dismissed, setDismissed] = useState(null);
  const [closing, setClosing] = useState(false);
  const [newBelow, setNewBelow] = useState(false);
  const [unread, setUnread] = useState(false);

  const launcher = useRef(null);
  const panel = useRef(null);
  const list = useRef(null);
  const area = useRef(null);
  const stick = useRef(true);
  const msgsRef = useRef(messages);
  msgsRef.current = messages;
  const ctxRef = useRef(null);
  const openRef = useRef(false);
  openRef.current = open;

  const context = routeNumber && dismissed !== routeNumber ? routeNumber : null;
  ctxRef.current = context;

  useEffect(() => {
    try { sessionStorage.setItem(keyFor(thread.lang), JSON.stringify(messages.slice(-60))); } catch { /* storage may be blocked */ }
  }, [messages, thread.lang]);

  /* ---------- open and close ---------- */
  const openPanel = useCallback(() => { setMounted(true); setClosing(false); setOpen(true); setUnread(false); }, []);
  const closePanel = useCallback(() => {
    setOpen(false);
    if (reduced()) { setMounted(false); launcher.current?.focus(); return; }
    setClosing(true);
  }, []);
  const onPanelAnimEnd = (e) => {
    if (e.target !== panel.current || !closing) return;
    setMounted(false);
    setClosing(false);
    launcher.current?.focus();
  };

  useLayoutEffect(() => {
    if (!mounted || !open) return;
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
    const L = langRef.current; // a reply that arrives after a language switch belongs to the old thread and is dropped
    const put = (fn) => setThread((s) => (s.lang !== L ? s : { ...s, messages: fn(s.messages) }));
    const found = q.match(TRACK)?.[0]?.toUpperCase() || ctxRef.current;
    const id = existingId || uid();
    put((m) =>
      existingId
        ? m.map((x) => (x.id === id ? { ...x, status: "sending", error: null } : x))
        : [...m, { id, role: "user", text: q, at: Date.now(), status: "sending" }]
    );
    setBusy(true);
    stick.current = true;
    try {
      const data = await api("/chatbot/messages", { method: "POST", body: { question: q, langue: L, ...(found ? { numero_suivi: found } : {}) } });
      const rid = uid();
      put((m) => [
        ...m.map((x) => (x.id === id ? { ...x, status: "sent" } : x)),
        { id: rid, role: "bot", text: data.reponse || translate("chat.noReply", undefined, L), at: Date.now() },
      ]);
      if (!openRef.current) setUnread(true);
    } catch (e) {
      put((m) => m.map((x) => (x.id === id ? { ...x, status: "error", error: friendly(e.message, L) } : x)));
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

  const clear = () => { setMessages([]); setDraft(""); area.current?.focus(); };
  const suggest = (questionKey) => ask(t(questionKey));

  const left = MAX - draft.length;
  const hasDraft = draft.trim().length >= MIN;
  // group consecutive messages of one author
  const rows = messages.map((m, i) => ({ ...m, first: messages[i - 1]?.role !== m.role, last: messages[i + 1]?.role !== m.role }));
  const closeIfMobile = () => { if (window.matchMedia("(max-width: 640px)").matches) closePanel(); };

  return (
    <>
      <button
        ref={launcher}
        type="button"
        className={`chat-launcher${open ? " is-away" : ""}`}
        onClick={openPanel}
        aria-label={t("chat.openAria")}
        aria-expanded={open}
        aria-controls="chat-panel"
        tabIndex={open ? -1 : 0}
      >
        <Icon name="chat" size={20} />
        <span className="chat-launcher-label">{t("chat.launcher")}</span>
        {unread && <span className="chat-unread" aria-label={t("chat.newReply")} />}
      </button>

      {mounted && (
        <section ref={panel} id="chat-panel" className={`chat-panel${closing ? " is-closing" : ""}`} role="dialog" aria-label={t("chat.panelAria")} onAnimationEnd={onPanelAnimEnd}>
          <header className="chat-head">
            <div className="chat-head-title">
              <span className="chat-name">{t("chat.title")}</span>
              <span className="chat-sub">{t("chat.subtitle")}</span>
            </div>
            <button type="button" className="chat-hbtn" onClick={clear} disabled={!messages.length} title={t("chat.newChat")} aria-label={t("chat.newChat")}>
              <Icon name="plus" />
            </button>
            <button type="button" className="chat-hbtn" onClick={closePanel} aria-label={t("chat.closeAria")}>
              <Icon name="close" />
            </button>
          </header>

          <div className="chat-body">
            <div ref={list} data-lenis-prevent className="chat-list" onScroll={onScroll} aria-live="polite" aria-relevant="additions text" role="log" aria-label={t("chat.conversation")}>
              {!messages.length ? (
                <div className="chat-empty">
                  <p className="chat-greeting"><strong>{t("chat.greetingTitle")}</strong><span>{t("chat.greetingText")}</span></p>
                  <div className="chat-chip-row">
                    {SUGGESTIONS.map(([label, question]) => (
                      <button key={label} type="button" className="chat-suggest" onClick={() => suggest(question)}>{t(label)}</button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {rows.map((m) =>
                    m.role === "bot" ? (
                      <div key={m.id} className={`chat-row bot${m.first ? " first" : ""}${m.last ? " last" : ""}`}>
                        <div className="chat-bubble bot">
                          <div className="chat-md"><BotText text={m.text} onNavigate={closeIfMobile} /></div>
                        </div>
                        <span className="chat-time">{time(m.at)}</span>
                      </div>
                    ) : (
                      <div key={m.id} className={`chat-row user${m.first ? " first" : ""}${m.last ? " last" : ""}`}>
                        <div className={`chat-bubble mine${m.status === "error" ? " is-error" : ""}`}>
                          <p>{m.text}</p>
                        </div>
                        {m.status === "error" ? (
                          <div className="chat-fail" role="alert">
                            <span>{m.error}</span>
                            <button type="button" onClick={() => ask(m.text, m.id)} disabled={busy}>{t("common.retry")}</button>
                          </div>
                        ) : (
                          <span className="chat-time">{m.status === "sending" ? t("chat.sending") : time(m.at)}</span>
                        )}
                      </div>
                    )
                  )}
                  {busy && (
                    <div className="chat-row bot first last">
                      <div className="chat-bubble bot chat-typing" role="status" aria-label={t("chat.typing")}>
                        <i /><i /><i />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
            {newBelow && (
              <button type="button" className="chat-jump" onClick={() => { stick.current = true; scrollDown(); }}>
                <Icon name="down" size={14} /> {t("chat.newMessage")}
              </button>
            )}
          </div>

          <footer className="chat-foot">
            {context && (
              <div className="chat-context">
                <span className="chat-context-chip">
                  {t("chat.contextChip", { number: context })}
                  <button type="button" onClick={() => setDismissed(context)} aria-label={t("chat.removeContext", { number: context })}>
                    <Icon name="close" size={12} />
                  </button>
                </span>
              </div>
            )}
            <div className="chat-composer">
              <label htmlFor="chat-input" className="sr-only">{t("chat.yourQuestion")}</label>
              <textarea
                id="chat-input"
                ref={area}
                rows={1}
                value={draft}
                maxLength={MAX}
                disabled={busy}
                placeholder={busy ? t("chat.waiting") : t("chat.placeholder")}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
                }}
              />
              <button type="button" className="chat-send" onClick={submit} disabled={busy || !hasDraft} aria-label={t("chat.send")}>
                <Icon name="send" />
              </button>
            </div>
            <div className="chat-meta">
              <span>{t("chat.hint")}</span>
              <span className={`chat-count${left <= 80 ? " show" : ""}${left <= 20 ? " warn" : left <= 50 ? " mid" : ""}`} aria-hidden={left > 80}>{left}</span>
            </div>
          </footer>
        </section>
      )}
    </>
  );
}
