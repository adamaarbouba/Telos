import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "./api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;
    api("/auth/me")
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const leave = () => { setToken(null); setUser(null); };
    window.addEventListener("session-expired", leave);
    return () => window.removeEventListener("session-expired", leave);
  }, []);

  async function login(email, password) {
    const data = await api("/auth/login", { method: "POST", form: { username: email, password } });
    setToken(data.access_token);
    setUser(await api("/auth/me"));
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}
