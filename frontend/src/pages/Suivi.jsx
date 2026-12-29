import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import Icon, { Arrow } from "../components/Icon";
import { Reveal } from "../components/motion";
import { ORDER, label, meaning } from "../components/public/data";
import { useI18n } from "../i18n";

export default function Suivi() {
  const { numero } = useParams();
  const { t, fmtDate } = useI18n();
  const day = (iso) => fmtDate(iso, { day: "2-digit", month: "short", year: "numeric" });
  const hour = (iso) => fmtDate(iso, { hour: "2-digit", minute: "2-digit" });
  const [colis, setColis] = useState(null);
  const [error, setError] = useState(null);
  const [at, setAt] = useState(-1); // how far the yellow bar is filled; grows to the current step after the first paint

  useEffect(() => {
    setColis(null);
    setError(null);
    setAt(-1);
    let live = true;
    api(`/suivi/${encodeURIComponent(numero)}`).then((c) => live && setColis(c)).catch((e) => live && setError(e));
    return () => { live = false; };
  }, [numero]);

  const idx = colis ? ORDER.indexOf(colis.statut) : -1;
  useEffect(() => {
    if (idx < 0) return;
    const timer = setTimeout(() => setAt(idx), 80);
    return () => clearTimeout(timer);
  }, [idx]);

  // assigning a livreur writes the same status twice: show each step once
  const etapes = colis?.etapes.filter((e, i, all) => i === 0 || e.statut !== all[i - 1].statut) ?? [];
  const when = (s) => etapes.find((e) => e.statut === s);

  const head = (
    <>
      <Link className="trk-back" to="/"><Arrow dir="w" /> {t("track.another")}</Link>
      <p className="trk-label">{t("common.trackingNumber")}</p>
      <h1 className="trk-num">{numero}</h1>
    </>
  );

  if (error) {
    const unreachable = Boolean(error.unreachable);
    return (
      <section className="trk-band trk-band-error" aria-labelledby="trk-err">
        <div className="shell">
          {head}
          <h2 id="trk-err" className="trk-status-name">{unreachable ? t("track.unavailable") : t("track.notFound")}</h2>
          <p className="trk-error" role="alert"><Icon name="alert" size={18} className="ico-lead" />{error.status === 404 ? t("track.notFoundMsg") : error.message}</p>
          <p className="trk-hint">{t("track.checkNumber")}</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="trk-band" aria-labelledby="trk-title" aria-busy={!colis}>
        <div className="shell">
          {head}
          {colis ? (
            <div className="trk-status">
              <h2 id="trk-title" className="trk-status-name">{label(colis.statut)}</h2>
              <p className="trk-status-text">{meaning(colis.statut)}</p>
            </div>
          ) : (
            <p id="trk-title" className="trk-loading" role="status">{t("track.loading")}</p>
          )}
        </div>
      </section>

      {colis && (
        <section className="trk-body">
          <div className="shell">
            <ol className="trk-route" aria-label={t("track.route")}>
              <li className="trk-fill" aria-hidden="true" style={{ width: `${((at + 1) / ORDER.length) * 100}%` }} />
              {ORDER.map((s, i) => {
                const e = when(s);
                return (
                  <li key={s} className={i < idx ? "past" : i === idx ? "here" : ""} aria-current={i === idx ? "step" : undefined}>
                    <span className="trk-step-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    <span className="trk-step-name">{label(s)}</span>
                    <span className="trk-step-time">{e ? day(e.date_changement) : "\u00a0"}</span>
                  </li>
                );
              })}
            </ol>

            <Reveal className="trk-history-wrap">
              <h2 id="hist-title" className="trk-history-title">{t("track.history")}</h2>
              <ul className="trk-history" aria-labelledby="hist-title">
                {[...etapes].reverse().map((e, i) => (
                  <li key={i}>
                    <span className="trk-when"><b>{day(e.date_changement)}</b>{hour(e.date_changement)}</span>
                    <span className="trk-hist-name">{label(e.statut)}</span>
                    <span className="trk-hist-note">{meaning(e.statut)}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
