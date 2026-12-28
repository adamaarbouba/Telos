import { useMemo } from "react";

/** A flat card. `plain` removes the shadow; `tape` is accepted and ignored. Children use .ink-mono, .ink-serif, <hr className="tear"/>. */
export function Ticket({ children, className = "", plain, tape, as: Tag = "div", style, ...rest }) {
  return (
    <div className="ticket-wrap" style={style}>
      <Tag className={`ticket${plain ? " plain" : ""} ${className}`} {...rest}>{children}</Tag>
    </div>
  );
}

/** Deterministic barcode made from any string. Purely decorative (aria-hidden). */
export function Barcode({ value, label = true }) {
  const bars = useMemo(() => {
    let h = 2166136261;
    for (const c of value) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const out = []; let x = 0;
    for (let i = 0; i < 46; i++) {
      h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
      const w = 1 + (h % 3), gap = 1 + ((h >>> 3) % 2);
      out.push({ x, w }); x += w + gap;
    }
    return { out, width: x };
  }, [value]);
  return (
    <div aria-hidden="true">
      <svg className="barcode" viewBox={`0 0 ${bars.width} 40`} preserveAspectRatio="none">
        {bars.out.map((b, i) => <rect key={i} x={b.x} y="0" width={b.w} height="40" fill="currentColor" />)}
      </svg>
      {label && <div className="barcode-num">{value}</div>}
    </div>
  );
}

const TONE = { LIVRE: "green", EN_TRANSIT: "blue", EN_STOCK: "blue", COLLECTE: "red", CREE: "muted" };
export const statusTone = (s) => TONE[s] ?? "muted";

/** A status chip. Same props as the old stamp so callers keep working: `tone` is red (attention), green, blue or muted.
 *  rotate, thump, now and onDark are accepted and ignored. */
export function Stamp({ children, tone = "red", big, small, className = "", rotate, thump, now, onDark, ...rest }) {
  return <span className={`stamp ${tone}${big ? " big" : ""}${small ? " small" : ""} ${className}`} {...rest}>{children}</span>;
}
