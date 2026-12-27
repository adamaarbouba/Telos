import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { reduced } from "../motion";

/** A bubble that flies up from the composer into the thread when it is new (with a small overshoot). */
export default function FlyIn({ className, fresh, from, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!fresh || !el || reduced()) return;
    const src = from?.()?.getBoundingClientRect();
    const me = el.getBoundingClientRect();
    const dy = src ? Math.min(Math.max(src.top - me.top, 50), 320) : 80;
    const tw = gsap.from(el, { y: dy, opacity: 0, scale: 0.94, duration: 0.55, ease: "back.out(1.3)", clearProps: "transform,opacity" });
    return () => tw.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
