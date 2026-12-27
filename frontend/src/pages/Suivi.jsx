import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { api } from "../api";
import { Reveal, reduced } from "../components/motion";
import useTear from "../components/public/useTear";
import { Barcode, Stamp, Ticket, statusTone } from "../components/paper";

const ORDER = ["CREE", "COLLECTE", "EN_STOCK", "EN_TRANSIT", "LIVRE"];
const SAYS = {
  CREE: "Registered by the sender.",
  COLLECTE: "A courier picked it up.",
  EN_STOCK: "At our depot.",
  EN_TRANSIT: "On its way to you.",
  LIVRE: "Delivered, proof on file.",
};
const label = (s) => s.replace("_", " ");
const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
const hour = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export default function Suivi() {
  const { numero } = useParams();
  const [colis, setColis] = useState(null);
  const [error, setError] = useState("");
  const trail = useRef(null);
  const paper = useRef(null);
  useTear(paper, [!!error]);

  useEffect(() => {
    setColis(null);
    setError("");
    let live = true;
    api(`/suivi/${encodeURIComponent(numero)}`).then((c) => live && setColis(c)).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, [numero]);

  // assigning a livreur writes the same status twice: show each step once
  const etapes = colis?.etapes.filter((e, i, all) => i === 0 || e.statut !== all[i - 1].statut) ?? [];

  // the route line draws while scrolling; each step lights and its stamp thumps when the line reaches it
  useLayoutEffect(() => {
    if (!colis || !trail.current) return;
    const steps = [...trail.current.querySelectorAll(".led-step")];
    const fill = trail.current.querySelector(".led-line i");
    if (reduced()) { steps.forEach((s) => s.classList.add("lit")); fill.style.transform = "scaleY(1)"; return; }
    const ctx = gsap.context(() => {
      gsap.set(".led-step .stamp", { opacity: 0 });
      gsap.to(fill, { scaleY: 1, ease: "none", scrollTrigger: { trigger: trail.current, start: "top 70%", end: "bottom 70%", scrub: true } });
      steps.forEach((step) => {
        const st = step.querySelector(".stamp");
        const rot = Number(st.style.getPropertyValue("--r").replace("deg", "")) || 0;
        ScrollTrigger.create({
          trigger: step, start: "top 72%",
          onEnter: () => { step.classList.add("lit"); gsap.fromTo(st, { scale: 2.4, opacity: 0, rotate: rot + 8 }, { scale: 1, opacity: 0.92, rotate: rot, duration: 0.22, ease: "power4.in", overwrite: true }); },
          onLeaveBack: () => { step.classList.remove("lit"); gsap.set(st, { opacity: 0 }); },
        });
      });
    }, trail);
    return () => ctx.revert();
  }, [colis]);

  const back = <Link className="back mono" to="/">← Track another</Link>;

  if (error) {
    const unreachable = /cannot be reached/i.test(error);
    return (
      <>
        <header className="head">{back}</header>
        <Reveal>
          <div className="slot-wrap rejected">
            <Ticket className="pt-waybill reject-paper">
              <div className="wb-main" ref={paper}>
                <div className="slot-top"><span className="ink-mono">Waybill</span><span className="ink-mono">Rejected label</span></div>
                <h1 className="ink-serif wb-number">{numero}</h1>
                <div className="reject-stamp"><Stamp big now rotate={-9} tone="red">{unreachable ? "Return to sender" : "Not found"}</Stamp></div>
              </div>
              <hr className="tear" />
              <div className="wb-foot">
                <p className="wb-says" role="alert">{error}</p>
                <Link className="slot-btn" to="/">Track another <span aria-hidden="true">↗</span></Link>
              </div>
            </Ticket>
          </div>
        </Reveal>
      </>
    );
  }

  const idx = colis ? ORDER.indexOf(colis.statut) : -1;
  const delivered = colis?.statut === "LIVRE";
  const tone = colis ? statusTone(colis.statut) : "red";

  return (
    <>
      <header className="head">{back}</header>
      <Reveal>
        <div className="slot-wrap">
          <Ticket tape className="pt-waybill" aria-busy={!colis}>
            <div className="wb-main" ref={paper}>
              <div className="slot-top"><span className="ink-mono">Waybill</span><span className="ink-mono">Telos delivery office</span></div>
              <span className="ink-mono wb-kicker">Tracking number</span>
              <h1 className="ink-serif wb-number">{numero}</h1>
              <Barcode value={numero} label={false} />
            </div>
            <hr className="tear" />
            <div className="wb-foot col">
              {colis ? (
                <>
                  <div className="wb-state">
                    <div>
                      <span className="ink-mono">{delivered ? "Final status" : "Current status"}</span>
                      <p className="wb-says">{SAYS[colis.statut] ?? label(colis.statut)}</p>
                    </div>
                    <div className="wb-stamp">
                      <Stamp big now rotate={-8} tone={tone}>{delivered ? "Delivered" : label(colis.statut)}</Stamp>
                    </div>
                  </div>
                  <ol className="route" aria-label="Route">
                    {ORDER.map((s, i) => (
                      <li key={s} className={i < idx ? "past" : i === idx ? (delivered ? "here done" : "here") : ""}>
                        <i /><span className="ink-mono">{label(s)}</span>
                      </li>
                    ))}
                  </ol>
                </>
              ) : (
                <p className="ink-mono wb-loading" role="status">Fetching the waybill…</p>
              )}
            </div>
          </Ticket>
        </div>
      </Reveal>

      {colis && (
        <section className="ledger-sec" aria-labelledby="ledger-title">
          <div className="ledger-head">
            <span className="label muted">Ledger</span>
            <h2 id="ledger-title">Every <span className="script">stamp</span> so far</h2>
          </div>
          <div className="pt-ledger" ref={trail}>
            <div className="led-line"><i /></div>
            {etapes.map((e, i) => (
              <div className="led-step" key={i}>
                <div className="led-when mono"><b>{day(e.date_changement)}</b><span>{hour(e.date_changement)}</span></div>
                <div className="led-what">
                  <Stamp onDark rotate={i % 2 ? 2 : -3} tone={statusTone(e.statut)}>{label(e.statut)}</Stamp>
                  <p>{SAYS[e.statut] ?? ""}</p>
                  {i === etapes.length - 1 && !delivered && <span className="script led-note">you are here</span>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
