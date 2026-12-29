import { Stamp, statusTone } from "../paper";
import { useI18n } from "../../i18n";
import { ORDER, label } from "./data";

/** Static sample data. Everything here is shown as an example, never real parcels. */
const TIMES = ["preview.time1", "preview.time2", "preview.time3", "preview.time4", ""];
const ROWS = [
  { n: "SL-2026-000214", zone: "preview.zoneMaarif", who: "preview.courier1", s: "EN_TRANSIT" },
  { n: "SL-2026-000215", zone: "preview.zoneAinSebaa", who: "preview.courier2", s: "EN_STOCK" },
  { n: "SL-2026-000216", zone: "preview.unassigned", who: "", s: "CREE" },
];
const TALLY = [["preview.tallyRegistered", 4], ["preview.tallyDepot", 6], ["preview.tallyRoad", 9], ["preview.tallyDelivered", 21]];

export function TrackingPreview() {
  const { t } = useI18n();
  const current = 3;
  return (
    <div className="pv-card" aria-label={t("preview.trackingAria")}>
      <div className="pv-head">
        <span className="pv-tag">{t("common.example")}</span>
        <span className="pv-title">{t("preview.trackingTitle")}</span>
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
              <span>{TIMES[i] ? t(TIMES[i]) : t("preview.expectedSoon")}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function DispatchPreview() {
  const { t } = useI18n();
  return (
    <div className="pv-card" aria-label={t("preview.dispatchAria")}>
      <div className="pv-head">
        <span className="pv-tag">{t("common.example")}</span>
        <span className="pv-title">{t("preview.dispatchTitle")}</span>
      </div>
      <div className="pv-body">
        <dl className="pv-tally">
          {TALLY.map(([k, v]) => (
            <div key={k}><dd>{v}</dd><dt>{t(k)}</dt></div>
          ))}
        </dl>
        <ul className="pv-rows">
          {ROWS.map((r) => (
            <li key={r.n}>
              <span className="pv-num">{r.n}</span>
              <span className="pv-sub">{t(r.zone)}{r.who ? `, ${t(r.who)}` : ""}</span>
              <Stamp small tone={statusTone(r.s)}>{label(r.s)}</Stamp>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
