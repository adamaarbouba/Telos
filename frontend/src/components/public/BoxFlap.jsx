import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import BrandMark from "./BrandMark";
import { planFlap } from "./choreo";

/** The route transition: a kraft panel with tape and the Telos mark covers the screen and peels
 *  upward to reveal the new page. Reveal-only: it never intercepts navigation and never takes clicks. */
export default function BoxFlap({ pathname }) {
  const root = useRef(null);
  const panel = useRef(null);
  const mark = useRef(null);
  const plan = planFlap(pathname);

  useLayoutEffect(() => {
    const p = planFlap(pathname);
    if (!p.run) return;
    const ctx = gsap.context(() => {
      gsap.set(root.current, { visibility: "visible" });
      gsap.set(panel.current, { yPercent: 0, rotate: 0, transformOrigin: "100% 0%" });
      const tl = gsap.timeline({ onComplete: () => gsap.set(root.current, { visibility: "hidden" }) });
      tl.fromTo(mark.current, { scale: 1.6, opacity: 0, rotate: -16 }, { scale: 1, opacity: 0.92, rotate: -8, duration: 0.2, ease: "power4.in" }, 0.02)
        .to(panel.current, { yPercent: -128, rotate: -2.5, duration: p.peel, ease: "power3.inOut" }, p.hold);
    }, root);
    return () => { ctx.revert(); if (root.current) root.current.style.visibility = "hidden"; };
  }, [pathname]);

  return (
    <div className="flap" ref={root} aria-hidden="true" data-run={plan.run ? "1" : "0"}>
      <div className="flap-panel" ref={panel}>
        <span className="flap-seam" />
        <span className="flap-tape" />
        <span className="flap-mark" ref={mark}><BrandMark /></span>
        <span className="flap-edge" />
      </div>
    </div>
  );
}
