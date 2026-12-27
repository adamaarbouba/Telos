import Arrow from "./Arrow";
import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { reduced } from "./motion";
import { Barcode, Stamp, statusTone } from "./paper";
import { Empty } from "./dash/kit";
import { Unfold, dealStrips, entryDelay, useTilt } from "./dash/fx";

const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "medium" });
const PRIO = { HAUTE: "high", NORMALE: "mid", BASSE: "low" };

/** Parcels as paper label strips. `actions(colis)` adds controls in the foot, `extra(colis)` a slip below,
 *  `overlay(colis)` something laid on top of the strip (a fresh stamp). */
export default function ColisRows({ items, actions, extra, overlay, empty }) {
  const ref = useRef(null);
  const tilt = useTilt();
  const sig = items.map((c) => c.id).sort((a, b) => a - b).join(",");
  useLayoutEffect(() => {
    if (reduced() || !ref.current) return;
    const ctx = gsap.context(() => dealStrips(ref.current, entryDelay(1.15)));
    return () => ctx.revert();
  }, [sig]);
  if (!items.length) return empty ?? <Empty title="No parcels yet." text="The desk is quiet." />;
  return (
    <div className="slips" ref={ref} {...tilt}>
      {items.map((c) => (
        <div className="slip-wrap" data-colis={c.id} key={c.id}>
        <article className={`slip prio-${PRIO[c.priorite] ?? "mid"}`}>
          <div className="slip-stub" aria-hidden="true"><Barcode value={c.numero_suivi} label={false} /></div>
          <div className="slip-body">
            <div className="slip-head">
              <div className="slip-main">
                <div className="slip-no">{c.numero_suivi}</div>
                <div className="slip-desc">{c.description}</div>
              </div>
              <Stamp small rotate={-5 + (c.id % 5) * 2} tone={statusTone(c.statut)} className="slip-status">{c.statut.replace("_", " ")}</Stamp>
            </div>
            <div className="slip-foot">
              <div className="slip-meta">
                <span>{c.ville_destination}</span>
                <span className="prio">{c.priorite === "HAUTE" ? "Rush" : c.priorite === "BASSE" ? "Low" : "Normal"}</span>
                <span>{day(c.date_creation)}</span>
              </div>
              <div className="slip-actions">
                <Link className="pbtn" to={`/suivi/${c.numero_suivi}`}>Track <span aria-hidden="true"><Arrow dir="ne" /></span></Link>
                {actions?.(c)}
              </div>
            </div>
            {extra?.(c) && <Unfold>{extra(c)}</Unfold>}
          </div>
          {overlay?.(c)}
        </article>
        </div>
      ))}
    </div>
  );
}
