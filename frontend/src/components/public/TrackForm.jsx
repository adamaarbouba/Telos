import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Arrow } from "../Icon";
import { FORMAT } from "./data";

/** Tracking number input and Track button. Goes to /suivi/<number>. */
export default function TrackForm({ id }) {
  const [numero, setNumero] = useState("");
  const [scanning, setScanning] = useState(false);
  const navigate = useNavigate();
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
      <label className="pub-label" htmlFor={id}>Tracking number</label>
      <div className="pub-track-row">
        <input id={id} ref={input} className="pub-input" value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="SL-2026-000001" autoComplete="off" spellCheck="false" maxLength={40} aria-describedby={`${id}-hint`} />
        <button className="pub-btn" disabled={scanning}>{scanning ? "Scanning" : "Track"} <Arrow dir="e" /></button>
      </div>
      <p id={`${id}-hint`} className="pub-hint" aria-live="polite">
        {odd ? "Unusual format, we will still look." : "Format SL-2026-000001. No account needed."}
      </p>
    </form>
  );
}
