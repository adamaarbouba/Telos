import { translate } from "./i18n";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const getToken = () => localStorage.getItem("token");
export const setToken = (token) =>
  token ? localStorage.setItem("token", token) : localStorage.removeItem("token");

const label = (k) => {
  const key = `errors.field.${k}`;
  const v = translate(key);
  return v === key ? k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, " ") : v;
};
const sentence = (t) => t.charAt(0).toUpperCase() + t.slice(1).replace(/\s+/g, " ").replace(/\.*$/, "");

/** Turn one validation fragment into plain words. */
function plainRule(msg) {
  const m = msg.replace(/^Value error,\s*/i, "");
  if (/needs id_livreur only|needs id_client_expediteur only/i.test(m)) return translate("errors.linkRule");
  if (/valid email/i.test(m)) return translate("errors.validEmail");
  const bytes = m.match(/at most (\d+) bytes/i); if (bytes) return translate("errors.maxChars", { n: bytes[1] });
  if (/field required|missing/i.test(m)) return translate("errors.required");
  const least = m.match(/at least (\d+) character/i); if (least) return translate("errors.minChars", { n: least[1] });
  const most = m.match(/at most (\d+) character/i); if (most) return translate("errors.maxChars", { n: most[1] });
  if (/valid (integer|number)/i.test(m)) return translate("errors.mustBeNumber");
  if (/greater than|less than/i.test(m)) return translate("errors.outOfRange");
  return m;
}

/** A readable message for the screen, in the current language. The API's own wording is kept when it is already a plain sentence.
 *  The backend answers its auth errors in French, so those are replaced by dictionary texts. */
export function friendlyError(status, message, { login = false } = {}) {
  if (status === 422 || /^(body|query|path)[.:]/.test(message)) {
    const parts = message.split(/;\s+(?=(?:body|query|path)\b)/).map((part) => {
      const m = part.match(/^(?:body|query|path)(?:\.([\w.]+))?:\s*(.*)$/s);
      if (!m) return sentence(plainRule(part));
      const rule = plainRule(m[2]);
      if (!m[1]) return sentence(rule);
      const name = label(m[1].split(".").pop());
      if (/^[A-Z]/.test(rule) || rule.toLowerCase().startsWith(name.toLowerCase())) return sentence(rule);
      return `${name} ${rule}`;
    });
    return [...new Set(parts)].map((p) => p.replace(/\.?$/, ".")).join(" ");
  }
  if (status === 401) return translate(login ? "errors.badLogin" : "errors.session");
  if (status === 403) return translate(/propre fiche|r\u00e9serv\u00e9/i.test(message) ? "errors.denied" : "errors.forbidden");
  if (status === 429) return translate("errors.tooMany");
  if (status >= 500) return translate("errors.server");
  return message;
}

/** Call the API with the saved token. Throws an Error with a readable message. */
export async function api(path, { method = "GET", body, form, file } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (body) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  } else if (form) {
    payload = new URLSearchParams(form);
  } else if (file) {
    payload = new FormData();
    payload.append("file", file);
  }

  let response;
  try {
    response = await fetch(BASE + path, { method, headers, body: payload });
  } catch {
    throw Object.assign(new Error(translate("errors.unreachable")), { unreachable: true });
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token) window.dispatchEvent(new Event("session-expired"));
    const message = typeof data.message === "string" ? data.message : translate("errors.generic");
    throw Object.assign(new Error(friendlyError(response.status, message, { login: path === "/auth/login" })), { status: response.status });
  }
  return data;
}

/** Build "?a=1&b=2" and skip the empty values. */
export function query(params) {
  const clean = Object.entries(params).filter(([, v]) => v !== "" && v != null);
  return clean.length ? "?" + new URLSearchParams(clean) : "";
}
