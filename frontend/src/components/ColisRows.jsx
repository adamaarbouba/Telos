import { Link } from "react-router-dom";
import { Arrow } from "./Icon";
import { Stamp, statusTone } from "./paper";
import { Empty } from "./dash/kit";

const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "medium" });
const PRIO = { HAUTE: ["high", "High"], NORMALE: ["mid", "Normal"], BASSE: ["low", "Low"] };

/** Parcels as table rows. `actions(colis)` adds controls at the end of the row, `extra(colis)` a block below it. */
export default function ColisRows({ items, actions, extra, empty }) {
  if (!items.length) return empty ?? <Empty title="No parcels yet." text="Parcels will show up here." />;
  return (
    <div className="ptable" role="list">
      <div className="prow phead" aria-hidden="true">
        <span className="c-no">Tracking</span><span className="c-desc">Description</span><span className="c-city">Destination</span>
        <span className="c-prio">Priority</span><span className="c-date">Created</span><span className="c-status">Status</span><span className="c-actions" />
      </div>
      {items.map((c, i) => {
        const [pk, pl] = PRIO[c.priorite] ?? PRIO.NORMALE;
        const more = extra?.(c);
        return (
          <article className="prow" role="listitem" data-colis={c.id} key={c.id} style={{ "--i": Math.min(i, 10) }}>
            <span className="c-no">{c.numero_suivi}</span>
            <span className="c-desc">{c.description}</span>
            <span className="c-city">{c.ville_destination}</span>
            <span className={`c-prio prio-${pk}`}><i aria-hidden="true" />{pl}</span>
            <span className="c-date">{day(c.date_creation)}</span>
            <span className="c-status"><Stamp key={c.statut} small tone={statusTone(c.statut)} className="swap">{c.statut.replace("_", " ")}</Stamp></span>
            <div className="c-actions">
              <Link className="btn small" to={`/suivi/${c.numero_suivi}`}>Track <Arrow dir="ne" /></Link>
              {actions?.(c)}
            </div>
            {more && <div className="c-extra">{more}</div>}
          </article>
        );
      })}
    </div>
  );
}
