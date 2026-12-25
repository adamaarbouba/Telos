const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const getToken = () => localStorage.getItem("token");
export const setToken = (token) =>
  token ? localStorage.setItem("token", token) : localStorage.removeItem("token");

/** Call the API with the saved token. Throws an Error with the API message. */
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
    throw new Error(message);
  }
  return data;
}

/** Build "?a=1&b=2" and skip the empty values. */
export function query(params) {
  const clean = Object.entries(params).filter(([, v]) => v !== "" && v != null);
  return clean.length ? "?" + new URLSearchParams(clean) : "";
}
