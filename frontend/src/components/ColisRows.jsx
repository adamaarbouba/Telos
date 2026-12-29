import { Link } from "react-router-dom";
import { Arrow } from "./Icon";
import { Stamp, statusTone } from "./paper";
import { Empty } from "./dash/kit";
import { useI18n } from "../i18n";
import { label as statusName } from "./public/data";

const PRIO = { HAUTE: "high", NORMALE: "mid", BASSE: "low" };

/** Parcels as table rows. `actions(colis)` adds controls at the end of the row, `extra(colis)` a block below it. */
export default function ColisRows({ items, actions, extra, empty }) {
  const { t, fmtDate } = useI18n();
  if (!items.length) return empty ?? <Empty title={t("parcels.emptyTitle")} text={t("parcels.emptyText")} />;
  return (
    <div className="ptable" role="list">
      <div className="prow phead" aria-hidden="true">
        <span className="c-no">{t("common.tracking")}</span><span className="c-desc">{t("common.description")}</span><span className="c-city">{t("common.destination")}</span>
        <span className="c-prio">{t("common.priority")}</span><span className="c-date">{t("common.created")}</span><span className="c-status">{t("common.status")}</span><span className="c-actions" />
      </div>
      {items.map((c, i) => {
        const pk = PRIO[c.priorite] ?? PRIO.NORMALE;
        const pl = t(`priorities.${PRIO[c.priorite] ? c.priorite : "NORMALE"}`);
        const more = extra?.(c);
        return (
          <article className="prow" role="listitem" data-colis={c.id} key={c.id} style={{ "--i": Math.min(i, 10) }}>
            <span className="c-no">{c.numero_suivi}</span>
            <span className="c-desc">{c.description}</span>
            <span className="c-city">{c.ville_destination}</span>
            <span className={`c-prio prio-${pk}`}><i aria-hidden="true" />{pl}</span>
            <span className="c-date">{fmtDate(c.date_creation, { dateStyle: "medium" })}</span>
            <span className="c-status"><Stamp key={c.statut} small tone={statusTone(c.statut)} className="swap">{statusName(c.statut)}</Stamp></span>
            <div className="c-actions">
              <Link className="btn small" to={`/suivi/${c.numero_suivi}`}>{t("parcels.trackLink")} <Arrow dir="ne" /></Link>
              {actions?.(c)}
            </div>
            {more && <div className="c-extra">{more}</div>}
          </article>
        );
      })}
    </div>
  );
}
