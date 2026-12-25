import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Giant serif title. Words, then letters, each letter rises out of a mask.
 *  `script` is one word shown in the script font and the accent colour. */
export function SplitTitle({ text, script }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (reduced()) return;
    // a context puts the letters back when React runs the effect twice in development
    const ctx = gsap.context(() => {
      gsap.from(".letter", { yPercent: 115, duration: 1.1, ease: "power4.out", stagger: 0.035, delay: 0.15 });
    }, ref);
    return () => ctx.revert();
  }, [text, script]);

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

/** Fade and rise about 24px when the block enters the screen, once only. */
export function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from(ref.current, {
        opacity: 0, y: 24, duration: 0.9, delay, ease: "power3.out",
        scrollTrigger: { trigger: ref.current, start: "top 92%", once: true },
      });
    });
    return () => ctx.revert();
  }, [delay]);

  return <div ref={ref} className={className}>{children}</div>;
}
