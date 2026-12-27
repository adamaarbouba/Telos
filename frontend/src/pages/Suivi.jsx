import Arrow from "../components/Arrow";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { api } from "../api";
import { reduced } from "../components/motion";
import useTear from "../components/public/useTear";
import { Barcode, Stamp, Ticket, statusTone } from "../components/paper";
import Dropped from "../components/public/Dropped";
import Confetti from "../components/public/Confetti";
import { slam } from "../components/public/ink";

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

/** A small cardboard box with a strip of tape, drawn in SVG. It rides the route line. */
function ParcelIcon() {
  return (
    <svg className="parcel" viewBox="0 0 28 26" width="34" height="32" aria-hidden="true">
      <path d="M3 8 14 3l11 5v12L14 25 3 20z" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M3 8l11 5 11-5M14 13v12" fill="none" stroke="var(--ink)" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M9 5.6l11 5v4l-3.2-1.4v-3.4L6 4.8z" fill="rgba(240,228,196,0.92)" stroke="var(--ink)" strokeWidth="0.8" />
    </svg>
  );
}

export default function Suivi() {
  const { numero } = useParams();
  const [colis, setColis] = useState(null);
  const [error, setError] = useState("");
  const trail = useRef(null);
  const paper = useRef(null);
  useTear(paper, [!!error]);
  const group = useRef(null);
  const route = useRef(null);
  const stampBox = useRef(null);
  const [burst, setBurst] = useState(null);
  const landed = useRef({ done: false, fns: [] });
  const whenLanded = (fn) => (landed.current.done ? fn() : landed.current.fns.push(fn));
  const onLanded = () => { landed.current.done = true; landed.current.fns.splice(0).forEach((f) => f()); };

  useEffect(() => {
    setColis(null);
    setError("");
    let live = true;
    api(`/suivi/${encodeURIComponent(numero)}`).then((c) => live && setColis(c)).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, [numero]);

  const idx = colis ? ORDER.indexOf(colis.statut) : -1;
  const delivered = colis?.statut === "LIVRE";
  const tone = colis ? statusTone(colis.statut) : "red";
  const rejStamp = useRef(null);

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
        gsap.from(step.querySelectorAll(".led-when, .led-what"), {
          x: -56, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.09,
          scrollTrigger: { trigger: step, start: "top 92%", once: true },
        });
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

  // after the waybill lands: the parcel travels along the route, then the status stamp slams
  useLayoutEffect(() => {
    if (!colis || !route.current || !stampBox.current) return;
    const stamp = stampBox.current.querySelector(".stamp");
    const flecks = [...stampBox.current.querySelectorAll(".fleck")];
    const lis = [...route.current.querySelectorAll("li")];
    const rot = -8;
    if (reduced()) { return; }
    const parcel = route.current.querySelector(".parcel");
    let dead = false;
    const ctx = gsap.context(() => {
      gsap.set(stamp, { opacity: 0 });
      gsap.set(parcel, { opacity: 0 });
      route.current.classList.add("travel");
    });
    const end = () => {
      if (parcel) { gsap.set(parcel, { x: 0 }); parcel.style.left = `calc(${(idx + 0.5) * 20}% - 17px)`; }
      route.current?.classList.remove("travel");
      lis.forEach((l) => l.classList.remove("reached"));
    };
    whenLanded(() => {
      if (dead) return;
      ctx.add(() => {
        const W = route.current.offsetWidth;
        const cx = (k) => ((k + 0.5) * W) / 5 - 17;
        const tl = gsap.timeline({ delay: 0.15 });
        tl.set(parcel, { x: cx(0), y: -14, opacity: 0, rotate: -10 })
          .add(() => lis[0].classList.add("reached"))
          .to(parcel, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" });
        for (let k = 1; k <= idx; k++) {
          tl.to(parcel, { x: cx(k), duration: 0.5, ease: "power2.inOut" })
            .to(parcel, { y: -12, rotate: k % 2 ? 8 : -8, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1 }, "<")
            .add(() => lis[k].classList.add("reached"));
        }
        tl.to(parcel, { y: -9, duration: 0.12, ease: "power2.out" })
          .to(parcel, { y: 0, rotate: 0, duration: 0.5, ease: "bounce.out" })
          .add(() => {
            slam(stamp, { rot, host: group.current, flecks, tone });
            if (delivered) gsap.delayedCall(0.3, () => {
              if (dead || !stampBox.current) return;
              const a = stampBox.current.getBoundingClientRect(), b = stampBox.current.closest(".slot-wrap").getBoundingClientRect();
              setBurst({ x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 });
            });
          })
          .add(end, ">0.6");
      });
    });
    return () => { dead = true; ctx.revert(); end(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colis]);

  // the REJECTED stamp slams after the waybill lands
  useLayoutEffect(() => {
    if (!error || reduced() || !rejStamp.current) return;
    const st = rejStamp.current.querySelector(".stamp");
    let dead = false;
    const ctx = gsap.context(() => { gsap.set(st, { opacity: 0 }); });
    whenLanded(() => { if (!dead) ctx.add(() => slam(st, { rot: -9, host: group.current })); });
    return () => { dead = true; ctx.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  const back = <Link className="back mono" to="/"><Arrow dir="w" /> Track another</Link>;

  if (error) {
    const unreachable = /cannot be reached/i.test(error);
    return (
      <>
        <header className="head">{back}</header>
        <div className="slot-wrap rejected">
          <Dropped tilt={-1} onLanded={onLanded}>
            <Ticket className="pt-waybill reject-paper">
              <div className="wb-main" ref={paper}>
                <div className="slot-top"><span className="ink-mono">Waybill</span><span className="ink-mono">Rejected label</span></div>
                <h1 className="ink-serif wb-number">{numero}</h1>
                <div className="reject-stamp" ref={rejStamp}><Stamp big rotate={-9} tone="red">{unreachable ? "Return to sender" : "Not found"}</Stamp></div>
              </div>
              <hr className="tear" />
              <div className="wb-foot">
                <p className="wb-says" role="alert">{error}</p>
                <Link className="slot-btn" to="/">Track another <span aria-hidden="true"><Arrow dir="ne" /></span></Link>
              </div>
            </Ticket>
          </Dropped>
        </div>
      </>
    );
  }

  return (
    <>
      <header className="head">{back}</header>
      <div className="slot-wrap">
        <Dropped tape groupRef={group} onLanded={onLanded}>
          <Ticket className="pt-waybill" aria-busy={!colis}>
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
                    <div className="wb-stamp" ref={stampBox}>
                      <Stamp big rotate={-8} tone={tone}>{delivered ? "Delivered" : label(colis.statut)}</Stamp>
                      {Array.from({ length: 8 }, (_, i) => <i key={i} className={`fleck ${tone}`} aria-hidden="true" />)}
                    </div>
                  </div>
                  <ol className="route" aria-label="Route" ref={route}>
                    {ORDER.map((s, i) => (
                      <li key={s} className={i < idx ? "past" : i === idx ? (delivered ? "here done" : "here") : ""}>
                        <i /><span className="ink-mono">{label(s)}</span>
                      </li>
                    ))}
                    <ParcelIcon />
                  </ol>
                </>
              ) : (
                <p className="ink-mono wb-loading" role="status">Fetching the waybill…</p>
              )}
            </div>
          </Ticket>
        </Dropped>
        {burst && <Confetti at={burst} onDone={() => setBurst(null)} />}
      </div>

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
