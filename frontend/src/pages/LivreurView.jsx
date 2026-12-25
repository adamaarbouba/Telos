import { useState } from "react";
import { api } from "../api";
import ColisRows from "../components/ColisRows";
import { Reveal } from "../components/motion";
import { Button, ErrorText, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";

const NEXT = { CREE: "COLLECTE", COLLECTE: "EN_STOCK", EN_STOCK: "EN_TRANSIT", EN_TRANSIT: "LIVRE" };

export default function LivreurView({ user }) {
  const [page, setPage] = useState(1);
  const base = `/livreurs/${user.id_livreur}/colis`;
  const list = useList(base, { page, size: 10 });
  const [files, setFiles] = useState({});
  const { error, busy, run } = useAction();

  const advance = (c, uploadFirst) =>
    run(async () => {
      if (uploadFirst) await api(`${base}/${c.id}/preuve`, { method: "PUT", file: files[c.id] });
      await api(`${base}/${c.id}/statut`, { method: "PATCH", body: { statut: NEXT[c.statut] } });
      await list.reload();
    });

  function actions(c) {
    const next = NEXT[c.statut];
    if (!next) return null;
    if (c.statut !== "EN_TRANSIT") {
      return <Button small solid disabled={busy} onClick={() => advance(c, false)}>Mark {next}</Button>;
    }
    // a proof file is needed to reach LIVRE
    return (
      <>
        <input type="file" accept=".pdf,.png,.jpg,.jpeg" className="mono" aria-label="Proof of delivery"
          onChange={(e) => setFiles({ ...files, [c.id]: e.target.files[0] })} />
        <Button small solid disabled={busy || !files[c.id]} onClick={() => advance(c, true)}>Upload proof and deliver</Button>
      </>
    );
  }

  return (
    <section>
      <span className="label mono muted">Assigned to you</span>
      <ErrorText>{error || list.error}</ErrorText>
      {list.data && (
        <Reveal>
          <div style={{ marginTop: "1.4rem" }}>
            <ColisRows items={list.data.items} actions={actions} />
          </div>
          <Pager page={page} setPage={setPage} pages={list.data.pages} />
        </Reveal>
      )}
    </section>
  );
}
