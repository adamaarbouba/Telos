import { useMemo, useState } from "react";
import { api } from "../api";
import ColisRows from "../components/ColisRows";
import { Desk, Empty, Ghosts, sleep } from "../components/dash/kit";
import { Reveal, reduced } from "../components/motion";
import { Stamp, statusTone } from "../components/paper";
import { ErrorText, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";

const NEXT = { CREE: "COLLECTE", COLLECTE: "EN_STOCK", EN_STOCK: "EN_TRANSIT", EN_TRANSIT: "LIVRE" };
const RANK = { HAUTE: 0, NORMALE: 1, BASSE: 2 };
const name = (s) => s.replace("_", " ");

export default function LivreurView({ user }) {
  const [page, setPage] = useState(1);
  const base = `/livreurs/${user.id_livreur}/colis`;
  const list = useList(base, { page, size: 10 });
  const [files, setFiles] = useState({});
  const [stamped, setStamped] = useState({});
  const [tick, setTick] = useState(0);
  const { error, busy, run } = useAction();

  const loadTallies = async () => {
    const r = await api(`${base}?size=100`);
    const left = r.items.filter((c) => c.statut !== "LIVRE");
    return [
      { label: "To deliver", value: left.length, tone: "red" },
      { label: "Rush", value: left.filter((c) => c.priorite === "HAUTE").length, tone: "red" },
      { label: "Delivered", value: r.items.length - left.length, tone: "green" },
    ];
  };

  // highest priority first, delivered ones last
  const items = useMemo(
    () => list.data && [...list.data.items].sort((a, b) => (a.statut === "LIVRE") - (b.statut === "LIVRE") || RANK[a.priorite] - RANK[b.priorite]),
    [list.data],
  );

  const advance = (c, uploadFirst) =>
    run(async () => {
      if (uploadFirst) await api(`${base}/${c.id}/preuve`, { method: "PUT", file: files[c.id] });
      await api(`${base}/${c.id}/statut`, { method: "PATCH", body: { statut: NEXT[c.statut] } });
      setStamped((s) => ({ ...s, [c.id]: NEXT[c.statut] }));
      setTick((t) => t + 1);
      if (!reduced()) await sleep(1100);
      await list.reload();
      setStamped((s) => { const n = { ...s }; delete n[c.id]; return n; });
    });

  function actions(c) {
    const next = NEXT[c.statut];
    if (!next) return null;
    if (c.statut !== "EN_TRANSIT") {
      return <button type="button" className="pbtn solid" disabled={busy} onClick={() => advance(c, false)}>Stamp {name(next)}</button>;
    }
    // a proof file is needed to reach LIVRE
    return (
      <>
        <label className={`attach${files[c.id] ? " has" : ""}`}>
          <input type="file" accept=".pdf,.png,.jpg,.jpeg" aria-label={`Attach the signed slip for ${c.numero_suivi}`}
            onChange={(e) => setFiles({ ...files, [c.id]: e.target.files[0] })} />
          <span className="clip" aria-hidden="true">+</span>
          <span className="attach-text">{files[c.id] ? files[c.id].name : "Attach the signed slip"}</span>
        </label>
        <button type="button" className="pbtn solid" disabled={busy || !files[c.id]} onClick={() => advance(c, true)}>Upload proof and deliver</button>
      </>
    );
  }

  const overlay = (c) => stamped[c.id] && (
    <Stamp key={stamped[c.id]} big now thump rotate={-9} tone={statusTone(stamped[c.id])} className="slip-overlay">{name(stamped[c.id])}</Stamp>
  );

  return (
    <>
      <Desk load={loadTallies} tick={tick} label="Route tallies" />
      <section>
        <span className="label mono muted">Route sheet, assigned to you</span>
        <ErrorText>{error || list.error}</ErrorText>
        {!list.data && !list.error && <Ghosts />}
        {items && (
          <Reveal>
            <div style={{ marginTop: "1.4rem" }}>
              <ColisRows items={items} actions={actions} overlay={overlay}
                empty={<Empty title="Nothing on your route." text="No parcel is waiting for you. Enjoy the quiet." stamp="Clear" />} />
            </div>
            <Pager page={page} setPage={setPage} pages={list.data.pages} />
          </Reveal>
        )}
      </section>
    </>
  );
}
