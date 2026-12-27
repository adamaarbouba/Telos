import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { reduced } from "../motion";
import { flapDelay } from "./choreo";

/** Like Reveal, but waits for the box flap and takes an extra `after` seconds when it is on screen at load. */
export default function Rise({ children, className = "", delay = 0, y = 26 }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced() || !ref.current) return;
    const el = ref.current;
    const above = el.getBoundingClientRect().top < window.innerHeight * 0.92;
    const ctx = gsap.context(() => {
      gsap.from(el, {
        opacity: 0, y, duration: 0.85, ease: "power3.out", delay: above ? flapDelay() + delay : delay,
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    });
    return () => ctx.revert();
  }, [delay, y]);
  return <div ref={ref} className={className}>{children}</div>;
}
