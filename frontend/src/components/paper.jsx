import { useLayoutEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reduced } from "./motion";

gsap.registerPlugin(ScrollTrigger);

/** A paper label lying on the desk. `plain` turns off the notches.
 *  Children use .ink-mono, .ink-serif, .ink-script, <hr className="tear"/>. */
export function Ticket({ children, className = "", plain, tape, as: Tag = "div", style, ...rest }) {
  return (
    <div className={`ticket-wrap${tape ? " taped" : ""}`} style={style}>
      <Tag className={`ticket paper-noise${plain ? " plain" : ""} ${className}`} {...rest}>{children}</Tag>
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

const TONE = { LIVRE: "green", EN_TRANSIT: "blue", EN_STOCK: "blue", COLLECTE: "red", CREE: "red" };
export const statusTone = (s) => TONE[s] ?? "red";

/** An ink stamp. When `thump` is true it slams onto the paper once, when it enters the screen
 *  (or immediately if `now`). `tone` is red, green or blue. `onDark` is for use outside paper. */
export function Stamp({ children, tone = "red", rotate = -6, big, onDark, thump, now, className = "", ...rest }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (!thump || reduced() || !ref.current) return;
    const el = ref.current;
    const ctx = gsap.context(() => {
      const slam = () => {
        const tl = gsap.timeline();
        tl.fromTo(el, { scale: 2.6, opacity: 0, rotate: rotate + 9 }, { scale: 1, opacity: 0.88, rotate, duration: 0.22, ease: "power4.in" });
        const host = el.closest(".ticket-wrap");
        if (host) tl.fromTo(host, { y: 0 }, { y: 4, duration: 0.05, yoyo: true, repeat: 1, ease: "power1.out" }, ">-0.02");
      };
      if (now) slam();
      else ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: slam });
    });
    return () => ctx.revert();
  }, [thump, now, rotate]);
  return (
    <span ref={ref} className={`stamp ${tone}${big ? " big" : ""}${onDark ? " on-dark" : ""} ${className}`} style={{ "--r": `${rotate}deg` }} {...rest}>
      {children}
    </span>
  );
}
