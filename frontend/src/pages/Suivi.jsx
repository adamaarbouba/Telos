import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import Icon, { Arrow } from "../components/Icon";
import { Stamp, statusTone } from "../components/paper";
import { MEANING, ORDER, label } from "../components/public/data";

const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
const hour = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export default function Suivi() {
  const { numero } = useParams();
  const [colis, setColis] = useState(null);
  const [error, setError] = useState("");
  const [at, setAt] = useState(0); // step the marker sits on; moves to the current one after the first paint

  useEffect(() => {
    setColis(null);
    setError("");
    setAt(0);
    let live = true;
    api(`/suivi/${encodeURIComponent(numero)}`).then((c) => live && setColis(c)).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, [numero]);

  const idx = colis ? ORDER.indexOf(colis.statut) : -1;
  const delivered = colis?.statut === "LIVRE";

  useEffect(() => {
    if (idx < 0) return;
    const t = setTimeout(() => setAt(idx), 80);
    return () => clearTimeout(t);
  }, [idx]);

  // assigning a livreur writes the same status twice: show each step once
  const etapes = colis?.etapes.filter((e, i, all) => i === 0 || e.statut !== all[i - 1].statut) ?? [];
  const when = (s) => etapes.find((e) => e.statut === s);

  const back = <Link className="pub-link" to="/"><Arrow dir="w" /> Track another parcel</Link>;

  if (error) {
    const unreachable = /cannot be reached/i.test(error);
    return (
      <div className="pub-narrow">
        <div className="pub-card">
          <span className="pub-label">Tracking number</span>
          <h1 className="pub-num-lg">{numero}</h1>
          <h2 className="pub-h3">{unreachable ? "Tracking is unavailable right now" : "Parcel not found"}</h2>
          <p className="pub-error-msg" role="alert"><Icon name="alert" size={16} className="ico-lead" />{error}</p>
          <p className="pub-sub">Check the number on your receipt and try again.</p>
          {back}
        </div>
      </div>
    );
  }

  return (
    <div className="pub-narrow">
      <p className="pub-back">{back}</p>
      <div className="pub-card" aria-busy={!colis}>
        <span className="pub-label">Tracking number</span>
        <h1 className="pub-num-lg">{numero}</h1>
        {colis ? (
          <>
            <div className="pub-state">
              <Stamp big tone={statusTone(colis.statut)}>{delivered ? "Delivered" : label(colis.statut)}</Stamp>
              <p>{MEANING[colis.statut] ?? ""}</p>
            </div>
            <div className="pub-routewrap">
            <ol className="pub-route" aria-label="Route">
              {ORDER.map((s, i) => {
                const e = when(s);
                return (
                  <li key={s} className={i < idx ? "past" : i === idx ? "here" : ""} aria-current={i === idx ? "step" : undefined}>
                    <i aria-hidden="true" />
                    <span className="pub-step-name">{label(s)}</span>
                    {e && <span className="pub-step-time">{day(e.date_changement)}</span>}
                  </li>
                );
              })}
            </ol>
            <span className="pub-marker" style={{ left: `${(at + 0.5) * 20}%` }} aria-hidden="true" />
            </div>
          </>
        ) : (
          <p className="pub-loading" role="status">Looking up this parcel...</p>
        )}
      </div>

      {colis && (
        <section className="pub-card pub-history" aria-labelledby="hist-title">
          <h2 id="hist-title" className="pub-h3">History</h2>
          <ul>
            {[...etapes].reverse().map((e, i) => (
              <li key={i}>
                <span className="pub-when"><b>{day(e.date_changement)}</b>{hour(e.date_changement)}</span>
                <Stamp small tone={statusTone(e.statut)}>{label(e.statut)}</Stamp>
                <span className="pub-note">{MEANING[e.statut] ?? ""}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
