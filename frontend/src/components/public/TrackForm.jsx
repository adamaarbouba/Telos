import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Arrow } from "../Icon";
import { useI18n } from "../../i18n";
import { FORMAT } from "./data";

/** Tracking number input and Track button. Goes to /suivi/<number>. */
export default function TrackForm({ id, hint = true }) {
  const [numero, setNumero] = useState("");
  const [scanning, setScanning] = useState(false);
  const navigate = useNavigate();
  const { t } = useI18n();
  const input = useRef(null);
  const clean = numero.trim();
  const odd = clean.length > 0 && !FORMAT.test(clean);

  function track(e) {
    e.preventDefault();
    if (scanning) return;
    if (!clean) { input.current?.focus(); return; }
    setScanning(true);
    const v = FORMAT.test(clean) ? clean.toUpperCase() : clean;
    navigate(`/suivi/${encodeURIComponent(v)}`);
  }

  return (
    <form className="pub-track" onSubmit={track} noValidate>
      <label className="pub-label" htmlFor={id}>{t("common.trackingNumber")}</label>
      <div className="pub-track-row">
        <input id={id} ref={input} className="pub-input" value={numero} onChange={(e) => setNumero(e.target.value)} placeholder={t("track.placeholder")} autoComplete="off" spellCheck="false" maxLength={40} aria-describedby={hint ? `${id}-hint` : undefined} />
        <button className="pub-btn" disabled={scanning}>{scanning ? t("track.scanning") : t("common.track")} <Arrow dir="e" /></button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="pub-hint" aria-live="polite">
          {odd ? t("track.hintUnusual") : t("track.hintFormat")}
        </p>
      )}
    </form>
  );
}
