import { Stamp, statusTone } from "../paper";
import { ORDER, label } from "./data";

/** Static sample data. Everything here is shown as an example, never real parcels. */
const TIMES = ["Mon 09:12", "Mon 14:40", "Mon 17:05", "Tue 08:30", ""];
const ROWS = [
  { n: "SL-2026-000214", zone: "Maarif", who: "Courier 1", s: "EN_TRANSIT" },
  { n: "SL-2026-000215", zone: "Ain Sebaa", who: "Courier 2", s: "EN_STOCK" },
  { n: "SL-2026-000216", zone: "Unassigned", who: "", s: "CREE" },
];
const TALLY = [["Registered", 4], ["At depot", 6], ["On the road", 9], ["Delivered", 21]];

export function TrackingPreview() {
  const current = 3;
  return (
    <div className="pv-card" aria-label="Example tracking timeline">
      <div className="pv-head">
        <span className="pv-tag">Example</span>
        <span className="pv-title">Tracking page</span>
      </div>
      <div className="pv-body">
        <div className="pv-line">
          <span className="pv-num">SL-2026-000214</span>
          <Stamp small tone={statusTone(ORDER[current])}>{label(ORDER[current])}</Stamp>
        </div>
        <ol className="pv-steps">
          {ORDER.map((s, i) => (
            <li key={s} className={i < current ? "done" : i === current ? "now" : ""}>
              <i aria-hidden="true" />
              <b>{label(s)}</b>
              <span>{TIMES[i] || "Expected soon"}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function DispatchPreview() {
  return (
    <div className="pv-card" aria-label="Example dispatch dashboard">
      <div className="pv-head">
        <span className="pv-tag">Example</span>
        <span className="pv-title">Dispatch dashboard</span>
      </div>
      <div className="pv-body">
        <dl className="pv-tally">
          {TALLY.map(([k, v]) => (
            <div key={k}><dd>{v}</dd><dt>{k}</dt></div>
          ))}
        </dl>
        <ul className="pv-rows">
          {ROWS.map((r) => (
            <li key={r.n}>
              <span className="pv-num">{r.n}</span>
              <span className="pv-sub">{r.zone}{r.who ? `, ${r.who}` : ""}</span>
              <Stamp small tone={statusTone(r.s)}>{label(r.s)}</Stamp>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
