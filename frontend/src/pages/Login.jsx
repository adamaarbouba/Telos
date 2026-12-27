import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { Reveal, SplitTitle } from "../components/motion";
import { Stamp, Ticket } from "../components/paper";
import useTear from "../components/public/useTear";
import { ErrorText, useAction } from "../components/ui";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [refused, setRefused] = useState(0);
  const { error, busy, run, setError } = useAction();
  const prev = useRef("");
  const top = useRef(null);
  useTear(top, [!!user]);

  // a fresh error means a fresh REFUSED stamp (key restarts its slam)
  useEffect(() => { if (error && error !== prev.current) setRefused((n) => n + 1); prev.current = error; }, [error]);

  if (user) return <Navigate to="/app" replace />;

  async function submit(e) {
    e.preventDefault();
    setError("");
    prev.current = "";
    const done = await run(async () => { await login(email, password); return true; });
    if (done) navigate("/app");
  }

  return (
    <>
      <header className="head">
        <div className="meta mono"><span className="accent">Staff counter</span></div>
        <SplitTitle text="Welcome" script="back." />
        <Reveal delay={0.3}><p className="lead">Sign in with the account a gestionnaire created for you.</p></Reveal>
      </header>
      <Reveal delay={0.2}>
        <div className="slot-wrap">
          <Ticket tape className="login-paper">
            <form onSubmit={submit}>
              <div className="lp-top" ref={top}>
                <span className="ink-mono">Counter form</span>
                <span className="ink-mono">Telos staff</span>
              </div>
              <h2 className="ink-serif lp-title">Sign in</h2>
              <hr className="tear lp-tear" />
              <label className="slot-field">
                <span className="ink-mono">Email</span>
                <input className="slot-input small" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
              </label>
              <label className="slot-field">
                <span className="ink-mono">Password</span>
                <input className="slot-input small" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
              </label>
              <div className="lp-error"><ErrorText>{error}</ErrorText></div>
              <div className="lp-foot">
                <span className="ink-mono">Signature</span>
                <button className="slot-btn" disabled={busy}>{busy ? "Checking" : "Sign in"} <span aria-hidden="true">↗</span></button>
              </div>
              {error && <div className="refused" aria-hidden="true"><Stamp key={refused} big now rotate={-12} tone="red">Refused</Stamp></div>}
            </form>
          </Ticket>
        </div>
      </Reveal>
    </>
  );
}
