import { forwardRef, useMemo } from "react";

const SLOTS = 18;

/** A barcode that fills in as the number is typed: each character adds a few bars.
 *  Empty slots show faint guide bars. The scan line is a child the page animates. */
const LiveBarcode = forwardRef(function LiveBarcode({ value }, scanRef) {
  const chars = [...value.toUpperCase()].slice(0, SLOTS);
  const slots = useMemo(() => {
    return Array.from({ length: SLOTS }, (_, i) => {
      const c = chars[i];
      if (!c) return { filled: false, bars: [1, 1, 1] };
      const n = c.charCodeAt(0);
      return { filled: true, bars: [1 + (n % 3), 1 + ((n >> 2) % 3), 1 + ((n >> 4) % 3)] };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <div className="live-barcode" aria-hidden="true">
      <div className="lb-bars">
        {slots.map((s, i) => (
          <span key={i} className={`lb-slot${s.filled ? " on" : ""}`}>
            {s.bars.map((w, j) => <i key={j} style={{ width: `${w * 2}px` }} />)}
          </span>
        ))}
      </div>
      <span className="lb-scan" ref={scanRef} />
    </div>
  );
});
export default LiveBarcode;
