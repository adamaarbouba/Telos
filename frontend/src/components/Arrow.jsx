/** One drawn arrow for the whole app, so it matches in every font. `dir`: e, w, ne, n.
 *  `hand` gives the looser marker version used next to script text. Colour follows the text. */
const PATHS = {
  e: "M3 12h17M14 6l6 6-6 6",
  w: "M21 12H4M10 6l-6 6 6 6",
  ne: "M6 18L18 6M9 6h9v9",
  n: "M12 21V4M6 10l6-6 6 6",
};
const HAND = "M2 15C8 9 14 16 22 11M17 5l6 6-7 6";

export default function Arrow({ dir = "e", hand = false }) {
  return (
    <svg className={`arrow-ico${hand ? " hand" : ""}`} viewBox={hand ? "0 0 26 22" : "0 0 24 24"} aria-hidden="true" focusable="false">
      <path d={hand ? HAND : PATHS[dir]} />
    </svg>
  );
}
