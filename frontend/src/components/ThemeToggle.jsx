import { useEffect, useState } from "react";
import { useI18n } from "../i18n";
import { getPref, setPref, nextPref, subscribe } from "../theme";

// 24px grid, 1.75 stroke, round caps: same drawing style as the rest of the icons.
const ICONS = {
  light: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
    </>
  ),
  dark: <path d="M20 14.2A8 8 0 0 1 9.8 4 8 8 0 1 0 20 14.2z" />,
  system: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
};

export default function ThemeToggle() {
  const [pref, setLocal] = useState(getPref);
  useEffect(() => subscribe(setLocal), []);
  const { t } = useI18n();
  const next = nextPref(pref);
  const vars = { current: t(`theme.${pref}`), next: t(`theme.${next}`) };
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => setPref(next)}
      aria-label={t("theme.aria", vars)}
      title={t("theme.title", vars)}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {ICONS[pref]}
      </svg>
    </button>
  );
}
