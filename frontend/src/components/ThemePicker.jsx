import { useEffect, useState } from "react";

const THEMES = [["navy", "Navy"], ["forest", "Forest"], ["graphite", "Graphite"], ["wine", "Wine"], ["brown", "Old brown"]];

/** Temporary: switch the desk palette live. Remove once one is chosen. */
export default function ThemePicker() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || "navy");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("telos-theme", theme); } catch { /* private mode */ }
  }, [theme]);
  return (
    <div className="theme-picker" role="group" aria-label="Palette">
      <span>Palette</span>
      {THEMES.map(([id, label]) => <button key={id} type="button" aria-pressed={theme === id} onClick={() => setTheme(id)}>{label}</button>)}
    </div>
  );
}
