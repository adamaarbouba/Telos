import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reduced } from "../motion";

/** Loose bits of packing in the side margins that drift at different speeds while scrolling (scrub, transform only).
 *  Hidden below 1360px so they never touch content. */
export default function Drifters() {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      const opts = { ease: "none", scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: 0.6 } };
      gsap.fromTo(".dr-tape", { y: 60, rotate: -20 }, { y: -420, rotate: 14, ...opts });
      gsap.fromTo(".dr-corner", { y: 140, rotate: 6 }, { y: -900, rotate: -18, ...opts });
      gsap.fromTo(".dr-ring", { y: -40, rotate: 0 }, { y: -1500, rotate: 90, ...opts });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <div className="drifters" ref={root} aria-hidden="true">
      <span className="dr-tape" style={{ top: "26%", left: "3.2%" }} />
      <span className="dr-corner" style={{ top: "58%", right: "2.4%" }} />
      <svg className="dr-ring" style={{ top: "70%", left: "2.2%" }} viewBox="0 0 100 100" width="92" height="92">
        <defs><path id="drp" d="M50 50 m-34 0 a34 34 0 1 1 68 0 a34 34 0 1 1 -68 0" /></defs>
        <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="1" />
        <text fontSize="11" letterSpacing="2.5" fill="currentColor" fontFamily="Big Shoulders Stencil Display Variable, Impact, sans-serif" fontWeight="800"><textPath href="#drp">RECEIVED  TELOS  RECEIVED  TELOS</textPath></text>
        <text x="50" y="58" textAnchor="middle" fontSize="26" fill="currentColor" fontFamily="Big Shoulders Stencil Display Variable, Impact, sans-serif" fontWeight="800">OK</text>
      </svg>
    </div>
  );
}
