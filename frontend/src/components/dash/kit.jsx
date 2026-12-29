import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { reduced } from "../motion";
import { useI18n } from "../../i18n";

/** A figure that counts up from 0 (integer steps, ease out). Width is reserved so nothing jumps. */
function Count({ value }) {
  const ref = useRef(null);
  const cur = useRef(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced()) { el.textContent = value; cur.current = value; return; }
    const o = { v: cur.current };
    el.textContent = Math.round(o.v);
    const tw = gsap.to(o, {
      v: value, duration: cur.current === value ? 0 : 0.6, ease: "power2.out",
      onUpdate: () => { cur.current = o.v; el.textContent = Math.round(o.v); },
      onComplete: () => { cur.current = value; el.textContent = value; },
    });
    return () => tw.kill();
  }, [value]);
  return <span ref={ref} style={{ minWidth: `${String(value).length}ch` }} />;
}

/** KPI cards. `load()` returns [{label, value, tone}] (tone: ok, info, warn or muted). Reloads when `tick` changes. */
export function Tallies({ load, tick = 0, label, n = 4 }) {
  const { t } = useI18n();
  const [vals, setVals] = useState(null);
  useEffect(() => {
    let live = true;
    load().then((v) => live && setVals(v)).catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);
  return (
    <dl className="kpis" aria-label={label ?? t("common.totals")}>
      {vals
        ? vals.map((v) => (
            <div key={v.label} className={`kpi ${v.tone ?? "muted"}`}>
              <dt>{t(v.label)}</dt>
              <dd><Count value={v.value} /></dd>
            </div>
          ))
        : Array.from({ length: n }, (_, i) => <div key={i} className="kpi skel" aria-hidden="true" />)}
    </dl>
  );
}

/** A plain underline tab bar with arrow key support. */
export function Tabs({ tabs, value, onChange, label, labelOf = (t) => t }) {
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
    <div className="dtabs" role="tablist" aria-label={label} onKeyDown={onKey}>
      {tabs.map((t) => (
        <button key={t} id={`tab-${t}`} role="tab" type="button" aria-selected={value === t} tabIndex={value === t ? 0 : -1}
          className={`dtab${value === t ? " on" : ""}`} onClick={() => onChange(t)}>{labelOf(t)}</button>
      ))}
    </div>
  );
}

/** A row of small filter chips (single choice). options: [[value, label]] */
export function Chips({ options, value, onChange, label }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(([v, l]) => (
        <button key={v} type="button" className={`chip-btn${value === v ? " on" : ""}`} aria-pressed={value === v} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  );
}

/** A plain empty state. */
export function Empty({ title, text }) {
  return (
    <div className="empty-card">
      <p className="empty-title">{title}</p>
      {text && <p className="empty-text">{text}</p>}
    </div>
  );
}

/** Skeleton rows with a light shimmer, shown only while loading. */
export function Skeleton({ n = 4 }) {
  return (
    <div className="skeletons" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <i key={i} />)}
    </div>
  );
}

/** Opens and closes its content with a simple height and opacity transition. Closed content is inert. */
export function Collapsible({ open, children, className = "" }) {
  return (
    <div className={`collapsible${open ? " open" : ""} ${className}`}>
      <div className="collapsible-inner" inert={!open}>{children}</div>
    </div>
  );
}

/** A labelled input or select. */
export function FormField({ label, as, options, blank, className = "", ...props }) {
  const { t } = useI18n();
  return (
    <label className={`ff ${className}`}>
      <span>{label}</span>
      {as === "select" ? (
        <select {...props}>
          <option value="">{blank ?? t("common.choose")}</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input {...props} />
      )}
    </label>
  );
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
