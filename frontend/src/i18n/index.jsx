import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import en from "./en";
import fr from "./fr";

const DICTS = { en, fr };
const STORE = "telos-lang";
const LOCALES = { en: "en-GB", fr: "fr-FR" };

function initial() {
  try {
    const saved = localStorage.getItem(STORE);
    if (saved === "en" || saved === "fr") return saved;
  } catch { /* storage may be blocked */ }
  const nav = typeof navigator !== "undefined" ? navigator.language || "" : "";
  return nav.toLowerCase().startsWith("fr") ? "fr" : "en";
}

// current language, readable outside React (api.js, formatters)
let current = initial();
if (typeof document !== "undefined") document.documentElement.lang = current;

export const getLang = () => current;

function lookup(dict, key) {
  let v = dict;
  for (const part of key.split(".")) {
    if (v == null || typeof v !== "object") return undefined;
    v = v[part];
  }
  return typeof v === "string" ? v : undefined;
}

/** Translate a key like "home.title" in the current language. {name} placeholders come from `vars`.
 *  Falls back to English, then to the key itself. */
export function translate(key, vars, lang = current) {
  const text = lookup(DICTS[lang], key) ?? lookup(en, key) ?? key;
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m)) : text;
}

/** "Delivered" or "Livré" for a status code such as EN_STOCK. Unknown codes come back as they are. */
export const statusLabel = (code, lang = current) => translate(`statuses.${code}`, undefined, lang).replace(/^statuses\./, "");

/** Format a date with the current locale. `opts` are Intl.DateTimeFormat options. */
export function fmtDate(date, opts = { dateStyle: "medium" }, lang = current) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(LOCALES[lang], opts).format(d);
}

export const fmtNumber = (n, opts, lang = current) => new Intl.NumberFormat(LOCALES[lang], opts).format(n);

/** Pick between two keys by count: plural("parcel.one", "parcel.other", n, { n }). */
export const plural = (one, other, n, vars) => translate(n === 1 ? one : other, { n, ...vars });

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(current);

  const setLang = useCallback((next) => {
    if (next !== "en" && next !== "fr") return;
    current = next;
    document.documentElement.lang = next;
    try { localStorage.setItem(STORE, next); } catch { /* storage may be blocked */ }
    setLangState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = translate("meta.title", undefined, lang);
  }, [lang]);

  const value = useMemo(() => ({
    lang,
    setLang,
    t: (key, vars) => translate(key, vars, lang),
    fmtDate: (date, opts) => fmtDate(date, opts, lang),
    fmtNumber: (n, opts) => fmtNumber(n, opts, lang),
  }), [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (ctx) return ctx;
  // outside a provider: still work with the current language, never crash
  return { lang: current, setLang: () => {}, t: (k, v) => translate(k, v), fmtDate, fmtNumber };
}
