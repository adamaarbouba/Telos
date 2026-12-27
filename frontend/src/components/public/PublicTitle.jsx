import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { reduced } from "../motion";
import { flapDelay } from "./choreo";

/** SplitTitle with a start delay (seconds after the box flap begins to peel). */
export default function PublicTitle({ text, script, delay = 0 }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from(".letter", { yPercent: 115, duration: 1, ease: "power4.out", stagger: 0.032, delay: flapDelay() + delay });
    }, ref);
    return () => ctx.revert();
  }, [text, script, delay]);
  const words = [...text.split(" ").map((w) => ({ w })), ...(script ? [{ w: script, script: true }] : [])];
  return (
    <h1 className="title" ref={ref} aria-label={script ? `${text} ${script}` : text}>
      {words.map(({ w, script: isScript }, i) => (
        <span key={i} aria-hidden="true">
          <span className={"word" + (isScript ? " script" : "")}>
            {[...w].map((c, j) => (
              <span className="letter-mask" key={j}><span className="letter">{c}</span></span>
            ))}
          </span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </h1>
  );
}
