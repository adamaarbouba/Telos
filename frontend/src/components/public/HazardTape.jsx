import { useEffect, useRef } from "react";

const PHRASES = ["FRAGILE", "THIS SIDE UP", "HANDLE WITH CARE", "KEEP DRY"];

/** A caution tape strip scrolling slowly and endlessly. Pure CSS animation, switched on only while it is
 *  on screen (the .on class), paused on hover, and off under reduced motion. */
export default function HazardTape() {
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("on", e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const run = (k) => (
    <span className="hz-run" key={k} aria-hidden={k > 0 ? "true" : undefined}>
      {PHRASES.map((p) => <span key={p}>{p}<i /></span>)}
    </span>
  );
  return (
    <div className="hazard" ref={root} role="img" aria-label="Fragile. This side up. Handle with care. Keep dry.">
      <div className="hz-band">
        <div className="hz-track">{[0, 1, 2, 3].map(run)}</div>
      </div>
    </div>
  );
}
