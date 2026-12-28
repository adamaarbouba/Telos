const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const getToken = () => localStorage.getItem("token");
export const setToken = (token) =>
  token ? localStorage.setItem("token", token) : localStorage.removeItem("token");

const FIELD = {
  email: "Email", mot_de_passe: "Password", telephone: "Phone", nom: "Last name", prenom: "First name", adresse: "Address",
  vehicule: "Vehicle", id_zone: "Zone", code_postal: "Postal code", role: "Role", id_livreur: "Courier",
  id_client_expediteur: "Client", description: "Description", ville_destination: "Destination", priorite: "Priority", question: "Question",
};
const label = (k) => FIELD[k] ?? (k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, " "));
const sentence = (t) => t.charAt(0).toUpperCase() + t.slice(1).replace(/\s+/g, " ").replace(/\.*$/, "");

/** Turn one validation fragment into plain words. */
function plainRule(msg) {
  const m = msg.replace(/^Value error,\s*/i, "");
  if (/needs id_livreur only|needs id_client_expediteur only/i.test(m)) return "Link a courier to a courier account, a client to a client account, and nothing to a manager account";
  if (/valid email/i.test(m)) return "Enter a valid email address";
  const bytes = m.match(/at most (\d+) bytes/i); if (bytes) return `must be at most ${bytes[1]} characters`;
  if (/field required|missing/i.test(m)) return "is required";
  const least = m.match(/at least (\d+) character/i); if (least) return `must have at least ${least[1]} characters`;
  const most = m.match(/at most (\d+) character/i); if (most) return `must have at most ${most[1]} characters`;
  if (/valid (integer|number)/i.test(m)) return "must be a number";
  if (/greater than|less than/i.test(m)) return "is out of range";
  return m;
}

/** A readable message for the screen. The API's own wording is kept when it is already a plain sentence. */
export function friendlyError(status, message) {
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
  if (status === 403) return "You do not have permission to do this.";
  if (status === 429) return "Too many requests. Try again in a minute.";
  if (status >= 500) return "Something went wrong on our side. Try again in a moment.";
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
    throw new Error("The server cannot be reached");
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token) window.dispatchEvent(new Event("session-expired"));
    const message = typeof data.message === "string" ? data.message : "Something went wrong";
    throw new Error(friendlyError(response.status, message));
  }
  return data;
}

/** Build "?a=1&b=2" and skip the empty values. */
export function query(params) {
  const clean = Object.entries(params).filter(([, v]) => v !== "" && v != null);
  return clean.length ? "?" + new URLSearchParams(clean) : "";
}
