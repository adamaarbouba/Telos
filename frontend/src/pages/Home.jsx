import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Chatbot from "../components/Chatbot";
import { Reveal } from "../components/motion";
import { Button, Field, PageHead } from "../components/ui";

export default function Home() {
  const [numero, setNumero] = useState("");
  const navigate = useNavigate();

  function track(e) {
    e.preventDefault();
    if (numero.trim()) navigate(`/suivi/${encodeURIComponent(numero.trim())}`);
  }

  return (
    <>
      <PageHead meta={<span className="accent">SmartLogi deliveries</span>} title="Where is my" script="parcel?">
        Type the tracking number you were given. No account needed.
      </PageHead>

      <Reveal>
        <form onSubmit={track} className="login-card">
          <Field label="Tracking number" value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="SL-2026-000001" required />
          <Button solid arrow>Track</Button>
        </form>
      </Reveal>

      <section className="section">
        <span className="label mono muted">Questions</span>
        <Reveal>
          <h2>Ask the assistant, <span className="script">it answers in seconds.</span></h2>
        </Reveal>
        <Reveal className="narrow" delay={0.1}>
          <p className="lead" style={{ margin: "1.2rem 0 2rem" }}>
            It explains the statuses and reads the public tracking of a parcel. It never sees names, phones or addresses.
          </p>
        </Reveal>
        <Reveal><Chatbot /></Reveal>
      </section>

      <Reveal>
        <p style={{ marginTop: "5rem" }}>
          <Link to="/login" className="script" style={{ fontSize: "1.5rem" }}>Are you a livreur, a client or a manager? Sign in →</Link>
        </p>
      </Reveal>
    </>
  );
}
