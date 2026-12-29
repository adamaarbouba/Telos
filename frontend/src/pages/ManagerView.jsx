import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import ColisRows from "../components/ColisRows";
import { Stamp, statusTone } from "../components/paper";
import { flash, sleepMs } from "../components/dash/fx";
import { Chips, Empty, Skeleton, Tabs, Tallies } from "../components/dash/kit";
import { ErrorText, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";
import { useI18n } from "../i18n";
import { label as statusName } from "../components/public/data";
import Resource from "./Resource";

const DATETIME = { dateStyle: "medium", timeStyle: "short" };
const count = (statut) => api(`/colis?size=1${statut ? `&statut=${statut}` : ""}`).then((r) => r.total);
const loadTallies = async () => {
  const [all, depot, road, done] = await Promise.all([count(), count("EN_STOCK"), count("EN_TRANSIT"), count("LIVRE")]);
  return [
    { label: "manager.tallyAll", value: all, tone: "muted" },
    { label: "manager.tallyDepot", value: depot, tone: "info" },
    { label: "manager.tallyRoad", value: road, tone: "info" },
    { label: "manager.tallyDelivered", value: done, tone: "ok" },
  ];
};

const STATUTS = ["CREE", "COLLECTE", "EN_STOCK", "EN_TRANSIT", "LIVRE"];
const TABS = ["Parcels", "Couriers", "Clients", "Zones", "Accounts", "Chatbot"]; // stable ids, labels come from manager.tab<Id>

export default function ManagerView() {
  const { t } = useI18n();
  const [tab, setTab] = useState("Parcels");
  return (
    <>
      <Tallies load={loadTallies} label={t("manager.totalsLabel")} />
      <Tabs tabs={TABS} value={tab} onChange={setTab} label={t("manager.tabsLabel")} labelOf={(id) => t(`manager.tab${id}`)} />
      <div className="tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`} key={tab}>
        {tab === "Parcels" && <Parcels />}
        {tab === "Couriers" && <Couriers />}
        {tab === "Clients" && <Clients />}
        {tab === "Zones" && <Zones />}
        {tab === "Accounts" && <Accounts />}
        {tab === "Chatbot" && <ChatLog />}
      </div>
    </>
  );
}

function Parcels() {
  const { t, fmtDate } = useI18n();
  const when = (iso) => fmtDate(iso, DATETIME);
  const [statut, setStatut] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const list = useList("/colis", { statut, q, page, size: 10, sort: "-date_creation" });
  const livreurs = useList("/livreurs", { size: 100 });
  const [history, setHistory] = useState({});
  const { error, busy, run } = useAction();

  const assign = (c, id) =>
    run(async () => {
      await api(`/colis/${c.id}/livreur`, { method: "PUT", body: { id_livreur: Number(id) } });
      await list.reload();
      await sleepMs(30);
      flash(document.querySelector(`select[data-colis="${c.id}"]`));
    });
  const toggleHistory = (c) =>
    run(async () => setHistory({ ...history, [c.id]: history[c.id] ? null : await api(`/colis/${c.id}/historique`) }));

  const actions = (c) => (
    <>
      <select data-colis={c.id} aria-label={t("manager.assignAria", { number: c.numero_suivi })} className="sel" value={c.id_livreur ?? ""} disabled={busy || c.statut === "LIVRE"}
        onChange={(e) => e.target.value && assign(c, e.target.value)}>
        <option value="">{t("manager.assignCourier")}</option>
        {(livreurs.data?.items ?? []).map((l) => <option key={l.id} value={l.id}>{l.prenom} {l.nom}</option>)}
      </select>
      <button type="button" className="btn small" aria-expanded={!!history[c.id]} onClick={() => toggleHistory(c)}>{history[c.id] ? t("manager.hideHistory") : t("manager.history")}</button>
    </>
  );
  const extra = (c) => history[c.id] && (
    <div className="history">
      <span className="history-title">{t("manager.historyOf", { number: c.numero_suivi })}</span>
      <ol>
        {history[c.id].map((h, i) => (
          <li key={i}>
            <Stamp small tone={statusTone(h.statut)}>{statusName(h.statut)}</Stamp>
            <span className="when">{when(h.date_changement)}</span>
            {h.commentaire && <span className="note">{h.commentaire}</span>}
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <section>
      <div className="lf">
        <label className="lf-search">
          <span className="label">{t("common.search")}</span>
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={t("manager.searchPlaceholder")} />
        </label>
        <div className="lf-status">
          <span className="label">{t("common.status")}</span>
          <Chips label={t("common.status")} value={statut} onChange={(v) => { setStatut(v); setPage(1); }}
            options={[["", t("common.all")], ...STATUTS.map((s) => [s, statusName(s)])]} />
        </div>
      </div>
      <ErrorText>{error || list.error}</ErrorText>
      {!list.data && !list.error && <Skeleton />}
      {list.data && (
        <div>
          <ColisRows items={list.data.items} actions={actions} extra={extra}
            empty={<Empty title={t("manager.noMatchTitle")} text={t("manager.noMatchText")} />} />
          <Pager page={page} setPage={setPage} pages={list.data.pages} />
        </div>
      )}
    </section>
  );
}

function Couriers() {
  const { t } = useI18n();
  const zones = useList("/zones", { size: 100 });
  return (
    <Resource
      path="/livreurs" noun="courier"
      title={(r) => `${r.prenom} ${r.nom}`} sub={(r) => `${r.vehicule} · ${r.telephone}`}
      fields={[
        { key: "nom", label: t("common.lastName") }, { key: "prenom", label: t("common.firstName") },
        { key: "telephone", label: t("common.phone") }, { key: "vehicule", label: t("common.vehicle") },
        { key: "id_zone", label: t("common.zone"), select: (zones.data?.items ?? []).map((z) => ({ value: z.id, label: `${z.nom} ${z.code_postal}` })), number: true },
      ]}
    />
  );
}

const Clients = () => {
  const { t } = useI18n();
  return (
  <Resource
    path="/clients" noun="client"
    title={(r) => `${r.prenom} ${r.nom}`} sub={(r) => `${r.email} · ${r.telephone}`}
    fields={[
      { key: "nom", label: t("common.lastName") }, { key: "prenom", label: t("common.firstName") },
      { key: "email", label: t("common.email"), type: "email" }, { key: "telephone", label: t("common.phone") }, { key: "adresse", label: t("common.address") },
    ]}
  />
  );
};

const Zones = () => {
  const { t } = useI18n();
  return (
  <Resource
    path="/zones" noun="zone"
    title={(r) => r.nom} sub={(r) => r.code_postal}
    fields={[{ key: "nom", label: t("common.name") }, { key: "code_postal", label: t("common.postalCode") }]}
  />
  );
};

function Accounts() {
  const { t } = useI18n();
  // an account signs in as ONE existing record: a courier, a client, or neither (manager). Pick it by name, not by number.
  const couriers = useList("/livreurs", { size: 100 });
  const clients = useList("/clients", { size: 100 });
  const opt = (r) => ({ value: r.id, label: `${r.prenom} ${r.nom}` });
  return (
    <Resource
      path="/utilisateurs" noun="account" canDelete
      title={(r) => r.email}
      sub={(r) => `${t(`roles.${r.role}`)}${r.id_livreur ? t("manager.courierRef", { id: r.id_livreur }) : ""}${r.id_client_expediteur ? t("manager.clientRef", { id: r.id_client_expediteur }) : ""}`}
      fields={[
        { key: "email", label: t("common.email"), type: "email" },
        { key: "mot_de_passe", label: t("manager.passwordLabel"), type: "password" },
        { key: "role", label: t("common.role"), select: ["GESTIONNAIRE", "LIVREUR", "CLIENT"].map((r) => ({ value: r, label: t(`roles.${r}`) })) },
        { key: "id_livreur", label: t("manager.courierOwner"), number: true, when: (f) => f.role === "LIVREUR", select: (couriers.data?.items ?? []).map(opt) },
        { key: "id_client_expediteur", label: t("manager.clientOwner"), number: true, when: (f) => f.role === "CLIENT", select: (clients.data?.items ?? []).map(opt) },
      ]}
    />
  );
}

function ChatLog() {
  const { t, fmtDate } = useI18n();
  const when = (iso) => fmtDate(iso, DATETIME);
  const [page, setPage] = useState(1);
  const list = useList("/chatbot/echanges", { page, size: 10 });
  return (
    <section>
      <ErrorText>{list.error}</ErrorText>
      {!list.data && !list.error && <Skeleton n={3} />}
      {list.data && (
        <>
          {!list.data.items.length && <Empty title={t("manager.chatEmptyTitle")} text={t("manager.chatEmptyText")} />}
          <div className="transcript" data-lenis-prevent hidden={!list.data.items.length}>
            {list.data.items.map((e) => (
              <div className="exchange" key={e.id}>
                <div className="exchange-meta">
                  <span>{when(e.date_creation)}</span>
                  {e.numero_suivi ? <Link to={`/suivi/${e.numero_suivi}`}>{e.numero_suivi}</Link> : <span>{t("common.noParcel")}</span>}
                </div>
                <p className="bubble-q">{e.question}</p>
                <div className="bubble-a"><span>{t("common.assistant")}</span><p>{e.reponse}</p></div>
              </div>
            ))}
          </div>
          <Pager page={page} setPage={setPage} pages={list.data.pages} />
        </>
      )}
    </section>
  );
}
