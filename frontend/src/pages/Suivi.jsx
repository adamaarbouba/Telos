import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { api } from "../api";
import { Reveal, reduced } from "../components/motion";
import { PageHead, Status } from "../components/ui";

const when = (iso) => new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

export default function Suivi() {
  const { numero } = useParams();
  const [colis, setColis] = useState(null);
  const [error, setError] = useState("");
  const timeline = useRef(null);

  useEffect(() => {
    setColis(null);
    setError("");
    api(`/suivi/${encodeURIComponent(numero)}`).then(setColis).catch((e) => setError(e.message));
  }, [numero]);

  // the line draws while scrolling and each dot lights up when the line reaches it
  useLayoutEffect(() => {
    if (!colis || !timeline.current) return;
    const steps = [...timeline.current.querySelectorAll(".step")];
    if (reduced()) { steps.forEach((s) => s.classList.add("lit")); timeline.current.querySelector(".line i").style.transform = "scaleY(1)"; return; }
    const ctx = gsap.context(() => {
      gsap.to(".line i", { scaleY: 1, ease: "none", scrollTrigger: { trigger: timeline.current, start: "top 70%", end: "bottom 70%", scrub: true } });
      steps.forEach((step) => ScrollTrigger.create({ trigger: step, start: "top 70%", onEnter: () => step.classList.add("lit"), onLeaveBack: () => step.classList.remove("lit") }));
    }, timeline);
    return () => ctx.revert();
  }, [colis]);

  // assigning a livreur writes the same status twice: show each step once
  const etapes = colis?.etapes.filter((e, i, all) => i === 0 || e.statut !== all[i - 1].statut) ?? [];

  if (error) {
    return (
      <PageHead back={{ to: "/", label: "Track another" }} meta={<span className="accent">Not found</span>} title="No such" script="parcel.">
        {error}
      </PageHead>
    );
  }
  if (!colis) return null;

  return (
    <>
      <PageHead back={{ to: "/", label: "Track another" }} meta={<><span className="accent">Tracking</span><Status value={colis.statut} /></>} title={colis.numero_suivi}>
        The steps of this parcel, from the first to the latest.
      </PageHead>
      <Reveal>
        <div className="timeline" ref={timeline}>
          <div className="line"><i /></div>
          {etapes.map((etape, i) => (
            <div className="step" key={i}>
              <div className="name">{etape.statut}</div>
              <div className="mono muted">{when(etape.date_changement)}</div>
            </div>
          ))}
        </div>
      </Reveal>
    </>
  );
}
