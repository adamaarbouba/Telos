import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { Arrow } from "../components/Icon";
import { useI18n } from "../i18n";
import { ErrorText, useAction } from "../components/ui";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [shake, setShake] = useState(0);
  const { error, busy, run, setError } = useAction();
  const prev = useRef("");

  // a fresh error restarts the short shake
  useEffect(() => { if (error && error !== prev.current) setShake((n) => n + 1); prev.current = error; }, [error]);

  if (user) return <Navigate to="/app" replace />;

  async function submit(e) {
    e.preventDefault();
    setError("");
    prev.current = "";
    const done = await run(async () => { await login(email, password); return true; });
    if (done) navigate("/app");
  }

  return (
    <div className="pub-login">
      <form key={shake} className={`pub-card${shake ? " shake" : ""}`} onSubmit={submit}>
        <h1 className="pub-h2">{t("login.title")}</h1>
        <p className="pub-sub">{t("login.sub")}</p>
        <label className="pub-label" htmlFor="login-email">{t("common.email")}</label>
        <input id="login-email" className="pub-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        <label className="pub-label" htmlFor="login-password">{t("common.password")}</label>
        <input id="login-password" className="pub-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        <div className="pub-error"><ErrorText>{error}</ErrorText></div>
        <button className="pub-btn" disabled={busy}>{busy ? t("login.checking") : t("login.submit")} <Arrow dir="e" /></button>
      </form>
    </div>
  );
}
