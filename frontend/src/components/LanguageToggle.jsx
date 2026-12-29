import { useI18n } from "../i18n";
import "../i18n/lang.css";

/** A small EN | FR switch for the header. */
export default function LanguageToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="lang-toggle" role="group" aria-label={t("lang.label")}>
      <button type="button" lang="en" aria-pressed={lang === "en"} aria-label={t("lang.switchToEn")} onClick={() => setLang("en")}>EN</button>
      <button type="button" lang="fr" aria-pressed={lang === "fr"} aria-label={t("lang.switchToFr")} onClick={() => setLang("fr")}>FR</button>
    </div>
  );
}
