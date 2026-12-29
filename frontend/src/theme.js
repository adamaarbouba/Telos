// Theme preference: "light", "dark" or "system" (default). Storage can throw, so every access is guarded.
const KEY = "telos-theme";
const MODES = ["system", "light", "dark"];
const listeners = new Set();
const media = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;

export function getPref() {
  try {
    const v = localStorage.getItem(KEY);
    if (MODES.includes(v)) return v;
  } catch { /* storage unavailable */ }
  return memory;
}
let memory = "system";

export function resolve(pref = getPref()) {
  if (pref === "light" || pref === "dark") return pref;
  return media && media.matches ? "light" : "dark";
}

export function apply() {
  const root = document.documentElement;
  const theme = resolve();
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "light" ? "#f4f6f8" : "#0e1014");
}

export function setPref(pref) {
  if (!MODES.includes(pref)) return;
  memory = pref;
  try { localStorage.setItem(KEY, pref); } catch { /* ignore */ }
  apply();
  listeners.forEach((fn) => fn(pref));
}

export function nextPref(pref) {
  return MODES[(MODES.indexOf(pref) + 1) % MODES.length];
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function initTheme() {
  apply();
  if (media) {
    const onChange = () => { if (getPref() === "system") apply(); };
    media.addEventListener ? media.addEventListener("change", onChange) : media.addListener(onChange);
  }
  window.addEventListener("storage", (e) => { if (e.key === KEY) { apply(); listeners.forEach((fn) => fn(getPref())); } });
}
