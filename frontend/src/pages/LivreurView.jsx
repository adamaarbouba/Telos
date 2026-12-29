import { useMemo, useState } from "react";
import { api } from "../api";
import Icon from "../components/Icon";
import ColisRows from "../components/ColisRows";
import { Empty, Skeleton, Tallies } from "../components/dash/kit";
import { collapse, restore, sleepMs } from "../components/dash/fx";
import { ErrorText, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";
import { useI18n } from "../i18n";
import { label as statusName } from "../components/public/data";

const NEXT = { CREE: "COLLECTE", COLLECTE: "EN_STOCK", EN_STOCK: "EN_TRANSIT", EN_TRANSIT: "LIVRE" };
const RANK = { HAUTE: 0, NORMALE: 1, BASSE: 2 };

export default function LivreurView({ user }) {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const base = `/livreurs/${user.id_livreur}/colis`;
  const list = useList(base, { page, size: 10 });
  const [files, setFiles] = useState({});
  const [tick, setTick] = useState(0);
  const { error, busy, run } = useAction();

  const loadTallies = async () => {
    const r = await api(`${base}?size=100`);
    const left = r.items.filter((c) => c.statut !== "LIVRE");
    return [
      { label: "courier.toDeliver", value: left.length, tone: "info" },
      { label: "courier.rush", value: left.filter((c) => c.priorite === "HAUTE").length, tone: "warn" },
      { label: "courier.delivered", value: r.items.length - left.length, tone: "ok" },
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
      const next = NEXT[c.statut];
      const row = () => document.querySelector(`[data-colis="${c.id}"]`);
      if (next === "LIVRE") await collapse(row());   // a delivered parcel leaves the to-deliver part of the list
      await list.reload();
      await sleepMs(40);
      if (next === "LIVRE") restore(row());
      setTick((t) => t + 1);
    });

  function actions(c) {
    const next = NEXT[c.statut];
    if (!next) return null;
    if (c.statut !== "EN_TRANSIT") {
      return <button type="button" className="btn primary small" disabled={busy} onClick={() => advance(c, false)}>{t("courier.moveTo", { status: statusName(next) })}</button>;
    }
    // a proof file is needed to reach LIVRE
    return (
      <>
        <label className={`attach${files[c.id] ? " has" : ""}`}>
          <input type="file" accept=".pdf,.png,.jpg,.jpeg" aria-label={t("courier.attachAria", { number: c.numero_suivi })}
            onChange={(e) => setFiles({ ...files, [c.id]: e.target.files[0] })} />
          <Icon name="paperclip" size={14} className="clip" />
          <span className="attach-text">{files[c.id] ? files[c.id].name : t("courier.attach")}</span>
        </label>
        <button type="button" className="btn primary small" disabled={busy || !files[c.id]} onClick={() => advance(c, true)}>{t("courier.uploadAndDeliver")}</button>
      </>
    );
  }

  return (
    <>
      <Tallies load={loadTallies} tick={tick} label={t("courier.totalsLabel")} n={3} />
      <section>
        <h2 className="section-title">{t("courier.assigned")}</h2>
        <ErrorText>{error || list.error}</ErrorText>
        {!list.data && !list.error && <Skeleton />}
        {items && (
          <div>
            <ColisRows items={items} actions={actions}
              empty={<Empty title={t("courier.emptyTitle")} text={t("courier.emptyText")} />} />
            <Pager page={page} setPage={setPage} pages={list.data.pages} />
          </div>
        )}
      </section>
    </>
  );
}
