import Arrow from "../components/Arrow";
import { useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Reveal, reduced } from "../components/motion";
import { Stamp, Ticket } from "../components/paper";
import useTear from "../components/public/useTear";
import LiveBarcode from "../components/public/LiveBarcode";
import Dropped from "../components/public/Dropped";
import PublicTitle from "../components/public/PublicTitle";
import Rise from "../components/public/Rise";
import SlipTilt from "../components/public/SlipTilt";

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
  const slips = useRef(null);
  useTear(slot);

  // the five route slips are tossed onto the desk one after another, then each stamp is inked
  useLayoutEffect(() => {
    if (reduced() || !slips.current) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray(".slip-toss");
      const stamps = items.map((el) => el.querySelector(".stamp"));
      gsap.set(items, { opacity: 0 });
      gsap.set(stamps, { opacity: 0 });
      ScrollTrigger.create({
        trigger: slips.current, start: "top 82%", once: true,
        onEnter: () => {
          const tl = gsap.timeline();
          items.forEach((el, i) => {
            const side = i % 2 ? 1 : -1;
            const at = i * 0.22;
            tl.fromTo(el, { x: side * 220, y: -40, rotate: side * 22, opacity: 0 }, { x: 0, y: 0, rotate: 0, opacity: 1, duration: 0.7, ease: "back.out(1.5)" }, at)
              .fromTo(stamps[i], { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 0.9, duration: 0.2, ease: "power4.in" }, at + 0.55)
              .fromTo(el, { y: 0 }, { y: 4, duration: 0.05, yoyo: true, repeat: 1, ease: "power1.out" }, at + 0.7);
          });
        },
      });
    }, slips);
    return () => ctx.revert();
  }, []);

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
        <PublicTitle text="Where is my" script="parcel?" delay={0.85} />
        <Rise delay={1.5}><p className="lead">Type the tracking number from your slip. No account needed.</p></Rise>
      </header>

      <div className="slot-wrap">
        <Dropped tape>
          <Ticket className="waybill-slot">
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
                  {scanning ? "Scanning" : "Track"} <span aria-hidden="true"><Arrow dir="ne" /></span>
                </button>
              </div>
            </form>
          </Ticket>
        </Dropped>
      </div>

      <section className="journey" aria-labelledby="journey-title">
        <Reveal>
          <div className="journey-head">
            <span className="label muted">The route</span>
            <h2 id="journey-title">How a parcel <span className="script">travels</span></h2>
          </div>
        </Reveal>
        <ol className="pt-slips" ref={slips}>
          {JOURNEY.map((s, i) => (
            <li key={s.status}>
              <SlipTilt>
                <Ticket plain className="pt-slip">
                  <span className="ink-mono slip-n">No. 0{i + 1}</span>
                  <div className="slip-stamp"><Stamp small tone={s.tone} rotate={s.rot}>{s.status.replace("_", " ")}</Stamp></div>
                  <p className="slip-text">{s.text}</p>
                </Ticket>
              </SlipTilt>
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
          <Link to="/login" className="script">Are you a livreur, a client or a manager? Sign in <Arrow hand /></Link>
        </p>
      </Reveal>
    </>
  );
}
