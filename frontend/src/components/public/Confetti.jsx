import { useLayoutEffect, useMemo, useRef } from "react";
import gsap from "gsap";

const KINDS = ["scrap a", "scrap b", "scrap c", "tape"];

/** One burst of 18 cardboard scraps and tape bits for about 1.2s, then it removes itself via `onDone`.
 *  `at` is the burst origin in px, relative to this component's box. */
export default function Confetti({ at, onDone }) {
  const root = useRef(null);
  const bits = useMemo(() => Array.from({ length: 18 }, (_, i) => ({
    kind: KINDS[i % 4], w: 10 + (i * 7) % 10, h: 7 + (i * 5) % 8, dx: (Math.random() - 0.5) * 340, up: 50 + Math.random() * 110,
    fall: 160 + Math.random() * 160, rot: (Math.random() - 0.5) * 720, delay: Math.random() * 0.08,
  })), []);
  useLayoutEffect(() => {
    const kids = root.current.children;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: () => onDone?.() });
      bits.forEach((b, i) => {
        tl.fromTo(kids[i], { x: 0, y: 0, opacity: 1, scale: 0.6, rotate: 0 }, { x: b.dx * 0.55, y: -b.up, scale: 1, rotate: b.rot * 0.4, duration: 0.34, ease: "power2.out" }, b.delay)
          .to(kids[i], { x: b.dx, y: b.fall, rotate: b.rot, duration: 0.85, ease: "power1.in" }, b.delay + 0.34)
          .to(kids[i], { opacity: 0, duration: 0.35, ease: "none" }, b.delay + 0.84);
      });
    }, root);
    return () => ctx.revert();
  }, [bits, onDone]);
  return (
    <div className="confetti" ref={root} aria-hidden="true" style={{ "--ox": `${at.x}px`, "--oy": `${at.y}px` }}>
      {bits.map((b, i) => <i key={i} className={b.kind} style={{ width: b.w, height: b.h }} />)}
    </div>
  );
}
