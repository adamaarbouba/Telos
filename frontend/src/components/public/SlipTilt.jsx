import { useEffect, useRef } from "react";
import gsap from "gsap";
import { reduced } from "../motion";

/** Wraps one route slip: a pointer-following 3D tilt (max 8deg, springs back) and a stamp re-inking thump on hover.
 *  The `toss` wrapper is animated by Home's arrival; the `tilt` wrapper only by the pointer. */
export default function SlipTilt({ children }) {
  const toss = useRef(null);
  const tilt = useRef(null);
  useEffect(() => {
    if (reduced()) return;
    const el = toss.current, t = tilt.current;
    const stamp = el.querySelector(".stamp");
    gsap.set(t, { transformPerspective: 760 });
    const move = (e) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * 2 - 1, py = ((e.clientY - r.top) / r.height) * 2 - 1;
      gsap.to(t, { rotationY: px * 8, rotationX: -py * 8, duration: 0.35, ease: "power2.out", overwrite: "auto" });
    };
    const enter = (e) => {
      if (e.pointerType === "touch") return;
      gsap.to(t, { y: -6, duration: 0.3, ease: "power2.out", overwrite: "auto" });
      if (stamp) gsap.fromTo(stamp, { scale: 1.45, opacity: 0.35 }, { scale: 1, opacity: 0.9, duration: 0.2, ease: "power4.in", overwrite: "auto" });
    };
    const leave = () => {
      gsap.to(t, { rotationX: 0, rotationY: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.45)", overwrite: "auto" });
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave);
      gsap.killTweensOf(t); gsap.set(t, { clearProps: "all" });
    };
  }, []);
  return <div className="slip-toss" ref={toss}><div className="slip-tilt" ref={tilt}>{children}</div></div>;
}
