/** One icon set for the whole app: 24px grid, round caps and joins, currentColor only.
 *  `size` is a pixel number, or omitted to follow the text (1em). Small sizes get a slightly
 *  heavier stroke so they stay crisp. Decorative by default, pass `title` to label one. */
const P = {
  "arrow-right": "M5 12h14M13 6l6 6-6 6",
  "arrow-left": "M19 12H5M11 6l-6 6 6 6",
  "arrow-up": "M12 19V5M6 11l6-6 6 6",
  "arrow-down": "M12 5v14M6 13l6 6 6-6",
  "arrow-up-right": "M6 18L18 6M8 6h10v10",
  "chevron-down": "M6 9l6 6 6-6",
  "chevron-right": "M9 6l6 6-6 6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  close: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
  paperclip: "M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l8.6-8.6a4 4 0 1 1 5.6 5.7l-8.6 8.5a2 2 0 0 1-2.8-2.8l8.5-8.5",
  upload: "M12 16V4M7 9l5-5 5 5M5 20h14",
  send: "M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z",
  chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  "new-chat": "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.4 2.6a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z",
  refresh: "M20 11a8 8 0 0 0-14.5-4.2L3 9M3 4v5h5M4 13a8 8 0 0 0 14.5 4.2L21 15M21 20v-5h-5",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3",
  external: "M15 3h6v6M10 14L21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
  alert: "M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01",
  box: "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  truck: "M2 5h12v10H2zM14 9h4l4 4v2h-8M7 15.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17 15.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20a8 8 0 0 1 16 0",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  pin: "M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21zM12 7.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
  monitor: "M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 20h8M12 16v4",
};

const NUDGE = { "arrow-right": "e", "arrow-left": "w", "arrow-up": "n", "arrow-up-right": "ne" };

export default function Icon({ name, size, title, className = "" }) {
  const d = P[name];
  if (!d) return null;
  const sw = typeof size === "number" ? (size <= 14 ? 2.1 : size <= 18 ? 1.9 : 1.75) : 2;
  const nudge = NUDGE[name];
  const cls = ["ico", nudge && `ico-${nudge}`, className].filter(Boolean).join(" ");
  const dim = size ?? "1em";
  return (
    <svg className={cls} viewBox="0 0 24 24" width={dim} height={dim} strokeWidth={sw}
      role={title ? "img" : undefined} aria-hidden={title ? undefined : "true"} aria-label={title} focusable="false">
      {title && <title>{title}</title>}
      <path d={d} />
    </svg>
  );
}

/** Old name for the arrows: `dir` e, w, n, ne. */
const DIR = { e: "arrow-right", w: "arrow-left", n: "arrow-up", ne: "arrow-up-right" };
export function Arrow({ dir = "e", size }) {
  return <Icon name={DIR[dir] ?? "arrow-right"} size={size} />;
}
