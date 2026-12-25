import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { Button, ErrorText, Field, PageHead, useAction } from "../components/ui";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { error, busy, run } = useAction();

  if (user) return <Navigate to="/app" replace />;

  async function submit(e) {
    e.preventDefault();
    const done = await run(async () => { await login(email, password); return true; });
    if (done) navigate("/app");
  }

  return (
    <>
      <PageHead meta={<span className="accent">Account</span>} title="Welcome" script="back.">
        Sign in with the account a gestionnaire created for you.
      </PageHead>
      <form className="login-card" onSubmit={submit}>
        <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        <Field label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        <ErrorText>{error}</ErrorText>
        <Button solid arrow disabled={busy}>Sign in</Button>
      </form>
    </>
  );
}
