import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { reduced } from "../motion";
import { flapDelay } from "./choreo";

/** A paper that DROPS onto the desk: falls from above, overshoots, settles with a slight tilt.
 *  Its shadow tightens as it lands, then the tape strip (if any) presses on.
 *  `onLanded` fires when everything has settled. Children are the <Ticket> (without the tape prop). */
export default function Dropped({ children, tape, delay = 0, className = "", groupRef, onLanded, tilt = -0.5 }) {
  const own = useRef(null);
  const ref = groupRef || own;
  const shadow = useRef(null);
  const strip = useRef(null);
  const cb = useRef(onLanded);
  cb.current = onLanded;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced()) { cb.current?.(); return; }
    let t;
    const ctx = gsap.context(() => {
      const drop = Math.min(window.innerHeight * 0.7, 560);
      gsap.set(el, { y: -drop, rotate: -7, opacity: 0, transformOrigin: "50% 100%" });
      gsap.set(shadow.current, { scaleX: 1.35, opacity: 0.1 });
      if (strip.current) gsap.set(strip.current, { opacity: 0, y: -30, scale: 1.3, rotate: -2.5 });
      const tl = gsap.timeline({ delay: flapDelay() + delay, onComplete: () => cb.current?.() });
      tl.to(el, { opacity: 1, duration: 0.12, ease: "none" }, 0)
        .to(el, { y: 12, rotate: tilt + 1.4, duration: 0.5, ease: "power2.in" }, 0)
        .to(shadow.current, { scaleX: 1, opacity: 0.55, duration: 0.5, ease: "power2.in" }, 0)
        .to(el, { y: -9, rotate: tilt - 0.7, duration: 0.2, ease: "power2.out" })
        .to(shadow.current, { scaleX: 1.12, opacity: 0.38, duration: 0.2, ease: "power2.out" }, "<")
        .to(el, { y: 0, rotate: tilt, duration: 0.3, ease: "bounce.out" })
        .to(shadow.current, { scaleX: 1, opacity: 0.55, duration: 0.3, ease: "power2.in" }, "<");
      if (strip.current) {
        tl.to(strip.current, { opacity: 1, y: 0, scale: 1, duration: 0.2, ease: "power3.in" }, ">0.05")
          .to(strip.current, { scaleY: 0.82, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.out" });
      }
    });
    return () => { clearTimeout(t); ctx.revert(); };
  }, [delay, tilt, ref]);

  return (
    <div className={`drop ${className}`} ref={ref}>
      <span className="drop-shadow" ref={shadow} aria-hidden="true" />
      {children}
      {tape && <span className="tape-strip" ref={strip} aria-hidden="true" />}
    </div>
  );
}
