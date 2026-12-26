import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { reduced } from "../motion";
import { Stamp } from "../paper";

/** Stamped tally figures on the desk. `load()` returns [{label, value, tone}]. Reloads when `tick` changes. */
export function Desk({ load, tick = 0, label = "Desk tallies" }) {
  const [vals, setVals] = useState(null);
  const ref = useRef(null);
  const shown = useRef(false);

  useEffect(() => {
    let live = true;
    load().then((v) => live && setVals(v)).catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  useLayoutEffect(() => {
    if (!vals || shown.current || reduced() || !ref.current) { if (vals) shown.current = true; return; }
    shown.current = true;
    const ctx = gsap.context(() => {
      gsap.from(".tally", { opacity: 0, scale: 1.6, duration: 0.3, ease: "power4.in", stagger: 0.12 });
    }, ref);
    return () => ctx.revert();
  }, [vals]);

  return (
    <dl className="desk" aria-label={label} ref={ref}>
      {(vals ?? []).map((v, i) => (
        <div key={v.label} className={`stamp on-dark tally ${v.tone ?? "red"}`} style={{ "--r": `${[-1.6, 1.2, -0.8, 1.8][i % 4]}deg` }}>
          <dd>{v.value}</dd>
          <dt>{v.label}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Ledger index tabs: folder tabs on the desk. The active one lifts. */
export function LedgerTabs({ tabs, value, onChange, label }) {
  const onKey = (e) => {
    const i = tabs.indexOf(value);
    const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (n === null) return;
    e.preventDefault();
    const t = tabs[(n + tabs.length) % tabs.length];
    onChange(t);
    requestAnimationFrame(() => document.getElementById(`tab-${t}`)?.focus());
  };
  return (
    <div className="ledger-tabs" role="tablist" aria-label={label} onKeyDown={onKey}>
      {tabs.map((t, i) => (
        <button key={t} id={`tab-${t}`} role="tab" type="button" aria-selected={value === t} tabIndex={value === t ? 0 : -1}
          className={`ledger-tab${value === t ? " on" : ""}`} onClick={() => onChange(t)}>
          <span className="no">{String(i + 1).padStart(2, "0")}</span>{t}
        </button>
      ))}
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

/** A friendly, in character empty state with a small stamp. */
export function Empty({ title, text, stamp = "Quiet" }) {
  return (
    <div className="empty-desk">
      <Stamp onDark small rotate={-7}>{stamp}</Stamp>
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
