import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { reduced } from "../motion";
import { entryDelay } from "./fx";
import { Stamp } from "../paper";

/** A figure that counts up from 0 (integer steps, ease out). Width is reserved so nothing jumps. */
function Count({ value, delay = 0, dur = 0.9 }) {
  const ref = useRef(null);
  const cur = useRef(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced()) { el.textContent = value; cur.current = value; return; }
    const o = { v: cur.current };
    el.textContent = Math.round(o.v);
    const tw = gsap.to(o, {
      v: value, duration: cur.current === value ? 0 : dur, delay, ease: "power2.out",
      onUpdate: () => { cur.current = o.v; el.textContent = Math.round(o.v); },
      onComplete: () => { cur.current = value; el.textContent = value; },
    });
    return () => tw.kill();
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref} className="count" style={{ minWidth: `${String(value).length}ch` }} />;
}

/** Stamped tally figures on the desk. `load()` returns [{label, value, tone}]. Reloads when `tick` changes.
 *  Entry: the stamps thump in one after another, their numbers count up. Later updates just count to the new value. */
export function Desk({ load, tick = 0, label = "Desk tallies" }) {
  const [vals, setVals] = useState(null);
  const ref = useRef(null);
  const first = useRef(true);
  const entry = useRef(null);

  useEffect(() => {
    let live = true;
    load().then((v) => live && setVals(v)).catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  const ready = !!vals;
  if (ready && entry.current === null) entry.current = entryDelay(0.45);
  useLayoutEffect(() => {
    if (!ready || reduced() || !ref.current) return;
    const ctx = gsap.context(() => {
      const els = ref.current.querySelectorAll(".tally");
      if (first.current) {
        const { delay } = entry.current;
        els.forEach((el, i) => {
          const tl = gsap.timeline({ delay: delay + i * 0.14 });
          tl.fromTo(el, { opacity: 0, scale: 1.7, rotation: "+=7" }, { opacity: 0.92, scale: 1, rotation: "-=7", duration: 0.26, ease: "power4.in", clearProps: "opacity" });
          tl.to(el, { y: 5, duration: 0.05, yoyo: true, repeat: 1, ease: "power1.out" }, ">-0.02");
        });
      }
    }, ref);
    return () => ctx.revert();
  }, [ready]);
  useEffect(() => { if (!ready) return; const t = setTimeout(() => { first.current = false; }, 2500); return () => clearTimeout(t); }, [ready]);

  const d0 = entry.current ? entry.current.delay : 0;
  return (
    <dl className="desk" aria-label={label} ref={ref}>
      {(vals ?? []).map((v, i) => (
        <div key={v.label} className={`stamp on-dark tally ${v.tone ?? "red"}`} style={{ "--r": `${[-1.6, 1.2, -0.8, 1.8][i % 4]}deg` }}>
          <dd><Count value={v.value} delay={first.current ? d0 + i * 0.14 + 0.24 : 0} /></dd>
          <dt>{v.label}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Ledger index tabs: folder tabs on the desk. The active one lifts with a spring, one accent bar slides underneath. */
export function LedgerTabs({ tabs, value, onChange, label }) {
  const list = useRef(null);
  const bar = useRef(null);
  const last = useRef(null);
  const onKey = (e) => {
    const i = tabs.indexOf(value);
    const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (n === null) return;
    e.preventDefault();
    const t = tabs[(n + tabs.length) % tabs.length];
    onChange(t);
    requestAnimationFrame(() => document.getElementById(`tab-${t}`)?.focus());
  };
  const place = (animate) => {
    const els = [...list.current.querySelectorAll("[role=tab]")];
    const idx = tabs.indexOf(value);
    const el = els[idx];
    if (!el) return;
    const pos = { x: el.offsetLeft, scaleX: el.offsetWidth / 100 };
    const tabsAnim = animate && !reduced();
    els.forEach((t, i) => {
      const on = i === idx;
      if (tabsAnim && (on || i === last.current)) gsap.to(t, { y: on ? -3 : 0, duration: on ? 0.7 : 0.3, ease: on ? "elastic.out(1.1, 0.5)" : "power2.out", overwrite: "auto" });
      else gsap.set(t, { y: on ? -3 : 0 });
    });
    if (tabsAnim) gsap.to(bar.current, { ...pos, duration: 0.5, ease: "power3.inOut", overwrite: "auto" });
    else gsap.set(bar.current, pos);
    last.current = idx;
  };
  useLayoutEffect(() => {
    place(last.current !== null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => place(false));
    ro.observe(list.current);
    document.fonts?.ready.then(() => place(false));
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  useLayoutEffect(() => {
    if (reduced()) return;
    const { delay } = entryDelay(0.95);
    const ctx = gsap.context(() => {
      gsap.from(list.current.querySelectorAll("[role=tab]"), { opacity: 0, y: "+=16", duration: 0.5, ease: "power3.out", stagger: 0.05, delay });
      gsap.from(bar.current, { opacity: 0, duration: 0.4, delay: delay + 0.3 });
    });
    return () => ctx.revert();
  }, []);
  return (
    <div className="ledger-tabs" role="tablist" aria-label={label} onKeyDown={onKey} ref={list}>
      {tabs.map((t, i) => (
        <button key={t} id={`tab-${t}`} role="tab" type="button" aria-selected={value === t} tabIndex={value === t ? 0 : -1}
          className={`ledger-tab${value === t ? " on" : ""}`} onClick={() => onChange(t)}>
          <span className="no">{String(i + 1).padStart(2, "0")}</span>{t}
        </button>
      ))}
      <span className="tab-ink" ref={bar} aria-hidden="true" />
    </div>
  );
}

/** A row of small ruled filter chips (single choice). options: [[value, label]] */
export function Chips({ options, value, onChange, label }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(([v, l]) => (
        <button key={v} type="button" className={`chip-btn${value === v ? " on" : ""}`} aria-pressed={value === v} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  );
}

/** Hangs its child from a thread and swings it once like a pendulum. */
function Pendulum({ children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced() || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.set(ref.current, { rotation: 24, transformOrigin: "50% 0" });
      gsap.to(ref.current, { keyframes: { rotation: [-16, 10, -5, 2, 0] }, duration: 2.1, ease: "sine.inOut", delay: 0.25 });
    });
    return () => ctx.revert();
  }, []);
  return <span className="pendulum" ref={ref}>{children}</span>;
}

/** A friendly, in character empty state with a small stamp. */
export function Empty({ title, text, stamp = "Quiet" }) {
  return (
    <div className="empty-desk">
      <Pendulum><Stamp onDark small rotate={-7}>{stamp}</Stamp></Pendulum>
      <p className="serif">{title}</p>
      <p className="muted">{text}</p>
    </div>
  );
}

/** Ghost slips that only fade in after a short wait, so quick loads never flash. */
export function Ghosts({ n = 4 }) {
  return (
    <div className="ghosts" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <i key={i} />)}
    </div>
  );
}

/** A form field that lives on paper. */
export function PaperField({ label, as, options, blank = "Choose", className = "", ...props }) {
  return (
    <label className={`pf ${className}`}>
      <span className="ink-mono">{label}</span>
      {as === "select" ? (
        <select className="pselect" {...props}>
          <option value="">{blank}</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input {...props} />
      )}
    </label>
  );
}

/** Callback ref for a Ticket: keeps its side notches level with its first .tear line, even if the ticket mounts later. */
export function useTearNotch() {
  return useCallback((t) => {
    if (!t) return;
    const fit = () => {
      const tear = t.querySelector(".tear");
      if (tear) t.style.setProperty("--notch-y", `${tear.offsetTop}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(t);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
