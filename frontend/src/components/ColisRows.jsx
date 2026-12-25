import { Link } from "react-router-dom";
import { Status } from "./ui";

const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "medium" });

/** The rows of a parcel list. `actions(colis)` adds buttons on the right. */
export default function ColisRows({ items, actions, extra }) {
  if (!items.length) return <p className="empty">Nothing here yet.</p>;
  return (
    <div className="rows">
      {items.map((c) => (
        <div className="row" key={c.id}>
          <div>
            <div className="name">{c.numero_suivi}</div>
            <div className="sub">{c.description}</div>
          </div>
          <div className="sub mono">{c.ville_destination} · {c.priorite} · {day(c.date_creation)}</div>
          <Status value={c.statut} />
          <div className="actions">
            <Link className="pill small" to={`/suivi/${c.numero_suivi}`}>Track <span className="arrow">↗</span></Link>
            {actions?.(c)}
          </div>
          {extra?.(c)}
        </div>
      ))}
    </div>
  );
}
