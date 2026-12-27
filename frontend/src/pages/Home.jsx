import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { Reveal, SplitTitle, reduced } from "../components/motion";
import { Stamp, Ticket } from "../components/paper";
import useTear from "../components/public/useTear";
import LiveBarcode from "../components/public/LiveBarcode";

const FORMAT = /^SL-\d{4}-\d{6}$/i;

const JOURNEY = [
  { status: "CREE", tone: "red", text: "Registered. The sender wrote the parcel into our books.", rot: -4 },
  { status: "COLLECTE", tone: "red", text: "Collected by a courier at the sender's door.", rot: 3 },
  { status: "EN_STOCK", tone: "blue", text: "At our depot, shelved and waiting for a route.", rot: -3 },
  { status: "EN_TRANSIT", tone: "blue", text: "On its way, in a livreur's van.", rot: 4 },
  { status: "LIVRE", tone: "green", text: "Delivered, with proof signed by the receiver.", rot: -5 },
];

export default function Home() {
  const [numero, setNumero] = useState("");
  const [scanning, setScanning] = useState(false);
  const navigate = useNavigate();
  const input = useRef(null);
  const slot = useRef(null);
  const scan = useRef(null);
  useTear(slot);

  const clean = numero.trim();
  const odd = clean.length > 0 && !FORMAT.test(clean);

  function go(value) {
    const v = FORMAT.test(value) ? value.toUpperCase() : value;
    navigate(`/suivi/${encodeURIComponent(v)}`);
  }

  function track(e) {
    e.preventDefault();
    if (scanning) return;
    if (!clean) { input.current?.focus(); return; }
    if (reduced() || !scan.current) { go(clean); return; }
    setScanning(true);
    const w = slot.current.offsetWidth;
    gsap.timeline({ onComplete: () => go(clean) })
      .set(scan.current, { opacity: 1, x: 0 })
      .to(scan.current, { x: w, duration: 0.6, ease: "power2.inOut" })
      .to(scan.current, { opacity: 0, duration: 0.12 });
  }

  function askDesk() {
    window.dispatchEvent(new CustomEvent("telos:chat", { detail: { open: true } }));
  }

  return (
    <>
      <header className="head">
        <div className="meta mono"><span className="accent">Telos deliveries</span></div>
        <SplitTitle text="Where is my" script="parcel?" />
        <Reveal delay={0.3}><p className="lead">Type the tracking number from your slip. No account needed.</p></Reveal>
      </header>

      <Reveal delay={0.2}>
        <div className="slot-wrap">
          <Ticket tape className="waybill-slot">
            <form onSubmit={track} noValidate>
              <div className="slot-main" ref={slot}>
                <div className="slot-top">
                  <span className="ink-mono">Waybill</span>
                  <span className="ink-mono">Telos delivery office</span>
                </div>
                <label className="slot-field">
                  <span className="ink-mono">Tracking number</span>
                  <input ref={input} className="slot-input" value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="SL-2026-000001" autoComplete="off" spellCheck="false" maxLength={40} aria-describedby="slot-hint" />
                </label>
                <LiveBarcode value={clean} ref={scan} />
              </div>
              <hr className="tear" />
              <div className="slot-foot">
                <p id="slot-hint" className="ink-mono slot-hint" aria-live="polite">
                  {odd ? "Unusual format, we will still look." : "Format SL-2026-000001"}
                </p>
                <button className="slot-btn" disabled={scanning}>
                  {scanning ? "Scanning" : "Track"} <span aria-hidden="true">↗</span>
                </button>
              </div>
            </form>
          </Ticket>
        </div>
      </Reveal>

      <section className="journey" aria-labelledby="journey-title">
        <Reveal>
          <div className="journey-head">
            <span className="label muted">The route</span>
            <h2 id="journey-title">How a parcel <span className="script">travels</span></h2>
          </div>
        </Reveal>
        <ol className="pt-slips">
          {JOURNEY.map((s, i) => (
            <li key={s.status}>
              <Ticket plain className="pt-slip">
                <span className="ink-mono slip-n">No. 0{i + 1}</span>
                <div className="slip-stamp"><Stamp thump small tone={s.tone} rotate={s.rot}>{s.status.replace("_", " ")}</Stamp></div>
                <p className="slip-text">{s.text}</p>
              </Ticket>
            </li>
          ))}
        </ol>
      </section>

      <Reveal>
        <div className="desk-line">
          <p className="desk-note"><span className="script">We are real people.</span> If a number does not work, we will look it up with you.</p>
          <button className="pill" type="button" onClick={askDesk}>Questions? Ask the front desk</button>
        </div>
      </Reveal>

      <Reveal>
        <p className="signin-line">
          <Link to="/login" className="script">Are you a livreur, a client or a manager? Sign in →</Link>
        </p>
      </Reveal>
    </>
  );
}
