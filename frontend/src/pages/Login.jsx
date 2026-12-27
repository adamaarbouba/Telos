import Arrow from "../components/Arrow";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { reduced } from "../components/motion";
import Dropped from "../components/public/Dropped";
import PublicTitle from "../components/public/PublicTitle";
import Rise from "../components/public/Rise";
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
  const group = useRef(null);
  const leaving = useRef(false);

  // wrong password: the paper shakes sideways, damped, while the REFUSED stamp thumps
  useLayoutEffect(() => {
    if (!refused || reduced() || !group.current) return;
    const g = gsap.timeline();
    [-20, 16, -11, 7, -4, 2, 0].forEach((x, i) => g.to(group.current, { x, rotate: x * 0.12, duration: 0.07 + i * 0.012, ease: "sine.inOut" }));
    return () => { g.kill(); gsap.set(group.current, { x: 0, rotate: 0 }); };
  }, [refused]);

  // a fresh error means a fresh REFUSED stamp (key restarts its slam)
  useEffect(() => { if (error && error !== prev.current) setRefused((n) => n + 1); prev.current = error; }, [error]);

  if (user && !leaving.current) return <Navigate to="/app" replace />;

  async function submit(e) {
    e.preventDefault();
    setError("");
    prev.current = "";
    leaving.current = true; // keep the form on screen while the paper folds away
    const done = await run(async () => { await login(email, password); return true; });
    if (!done) { leaving.current = false; return; }
    if (reduced() || !group.current) { navigate("/app"); return; }
    gsap.set(group.current, { transformPerspective: 900, transformOrigin: "50% 0%" });
    gsap.timeline({ onComplete: () => navigate("/app") })
      .to(group.current, { y: 8, scaleY: 0.985, duration: 0.12, ease: "power1.out" })
      .to(group.current, { rotationX: -105, y: -50, opacity: 0, duration: 0.55, ease: "power2.in" });
  }

  return (
    <>
      <header className="head">
        <div className="meta mono"><span className="accent">Staff counter</span></div>
        <PublicTitle text="Welcome" script="back." delay={0.85} />
        <Rise delay={1.4}><p className="lead">Sign in with the account a gestionnaire created for you.</p></Rise>
      </header>
      <div className="slot-wrap">
        <Dropped tape groupRef={group}>
          <Ticket className="login-paper">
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
                <button className="slot-btn" disabled={busy}>{busy ? "Checking" : "Sign in"} <span aria-hidden="true"><Arrow dir="ne" /></span></button>
              </div>
              {error && <div className="refused" aria-hidden="true"><Stamp key={refused} big now rotate={-12} tone="red">Refused</Stamp></div>}
            </form>
          </Ticket>
        </Dropped>
      </div>
    </>
  );
}
