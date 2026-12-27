import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Link } from "react-router-dom";
import { api } from "../api";
import ColisRows from "../components/ColisRows";
import { reduced } from "../components/motion";
import { Stamp, statusTone } from "../components/paper";
import { pulse, sleepMs, useBubbles } from "../components/dash/fx";
import { Chips, Desk, Empty, Ghosts, LedgerTabs } from "../components/dash/kit";
import { ErrorText, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";
import Resource from "./Resource";

const stampDay = (iso) => new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
const count = (statut) => api(`/colis?size=1${statut ? `&statut=${statut}` : ""}`).then((r) => r.total);
const loadTallies = async () => {
  const [all, depot, road, done] = await Promise.all([count(), count("EN_STOCK"), count("EN_TRANSIT"), count("LIVRE")]);
  return [
    { label: "All parcels", value: all, tone: "red" },
    { label: "At the depot", value: depot, tone: "blue" },
    { label: "On the road", value: road, tone: "blue" },
    { label: "Delivered", value: done, tone: "green" },
  ];
};

const STATUTS = ["CREE", "COLLECTE", "EN_STOCK", "EN_TRANSIT", "LIVRE"];
const TABS = ["Parcels", "Couriers", "Clients", "Zones", "Accounts", "Chatbot"];

export default function ManagerView() {
  const [tab, setTab] = useState("Parcels");
  const sheet = useRef(null);
  const prev = useRef(0);
  useLayoutEffect(() => {
    const i = TABS.indexOf(tab);
    if (i === prev.current) return;
    const dir = Math.sign(i - prev.current);
    prev.current = i;
    if (reduced() || !sheet.current) return;
    const ctx = gsap.context(() => gsap.fromTo(sheet.current, { x: dir * 48, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: "power3.out", clearProps: "transform,opacity" }));
    return () => ctx.revert();
  }, [tab]);
  return (
    <>
      <Desk load={loadTallies} label="Parcel tallies" />
      <LedgerTabs tabs={TABS} value={tab} onChange={setTab} label="Desk sections" />
      <div className="ledger-body" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        <div className="sheet" ref={sheet}>
          {tab === "Parcels" && <Parcels />}
          {tab === "Couriers" && <Couriers />}
          {tab === "Clients" && <Clients />}
          {tab === "Zones" && <Zones />}
          {tab === "Accounts" && <Accounts />}
          {tab === "Chatbot" && <ChatLog />}
        </div>
      </div>
    </>
  );
}

function Parcels() {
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
      pulse(document.querySelector(`select[data-colis="${c.id}"]`));
    });
  const toggleHistory = (c) =>
    run(async () => setHistory({ ...history, [c.id]: history[c.id] ? null : await api(`/colis/${c.id}/historique`) }));

  const actions = (c) => (
    <>
      <select data-colis={c.id} aria-label={`Assign a livreur to ${c.numero_suivi}`} className="pselect" value={c.id_livreur ?? ""} disabled={busy || c.statut === "LIVRE"}
        onChange={(e) => e.target.value && assign(c, e.target.value)}>
        <option value="">Assign a livreur</option>
        {(livreurs.data?.items ?? []).map((l) => <option key={l.id} value={l.id}>{l.prenom} {l.nom}</option>)}
      </select>
      <button type="button" className="pbtn" aria-expanded={!!history[c.id]} onClick={() => toggleHistory(c)}>{history[c.id] ? "Hide history" : "History"}</button>
    </>
  );
  const extra = (c) => history[c.id] && (
    <div className="history-slip">
      <span className="ink-mono">Trail of {c.numero_suivi}</span>
      <ol>
        {history[c.id].map((h, i) => (
          <li key={i}>
            <Stamp small rotate={0} tone={statusTone(h.statut)}>{h.statut.replace("_", " ")}</Stamp>
            <span className="when">{stampDay(h.date_changement)}</span>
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
          <span className="label">Search</span>
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Number, city, description" />
        </label>
        <div className="lf-status">
          <span className="label" id="status-label">Status</span>
          <Chips label="Status" value={statut} onChange={(v) => { setStatut(v); setPage(1); }}
            options={[["", "All"], ...STATUTS.map((s) => [s, s.replace("_", " ")])]} />
        </div>
      </div>
      <ErrorText>{error || list.error}</ErrorText>
      {!list.data && !list.error && <Ghosts />}
      {list.data && (
        <div>
          <ColisRows items={list.data.items} actions={actions} extra={extra}
            empty={<Empty title="No parcel matches." text="Try another word or clear the status." stamp="Nothing" />} />
          <Pager page={page} setPage={setPage} pages={list.data.pages} />
        </div>
      )}
    </section>
  );
}

function Couriers() {
  const zones = useList("/zones", { size: 100 });
  return (
    <Resource
      path="/livreurs" noun="courier"
      title={(r) => `${r.prenom} ${r.nom}`} sub={(r) => `${r.vehicule} · ${r.telephone}`}
      fields={[
        { key: "nom", label: "Last name" }, { key: "prenom", label: "First name" },
        { key: "telephone", label: "Phone" }, { key: "vehicule", label: "Vehicle" },
        { key: "id_zone", label: "Zone", select: (zones.data?.items ?? []).map((z) => ({ value: z.id, label: `${z.nom} ${z.code_postal}` })), number: true },
      ]}
    />
  );
}

const Clients = () => (
  <Resource
    path="/clients" noun="client"
    title={(r) => `${r.prenom} ${r.nom}`} sub={(r) => `${r.email} · ${r.telephone}`}
    fields={[
      { key: "nom", label: "Last name" }, { key: "prenom", label: "First name" },
      { key: "email", label: "Email", type: "email" }, { key: "telephone", label: "Phone" }, { key: "adresse", label: "Address" },
    ]}
  />
);

const Zones = () => (
  <Resource
    path="/zones" noun="zone"
    title={(r) => r.nom} sub={(r) => r.code_postal}
    fields={[{ key: "nom", label: "Name" }, { key: "code_postal", label: "Postal code" }]}
  />
);

function Accounts() {
  return (
    <Resource
      path="/utilisateurs" noun="account" canDelete
      title={(r) => r.email}
      sub={(r) => `${r.role}${r.id_livreur ? ` · courier #${r.id_livreur}` : ""}${r.id_client_expediteur ? ` · client #${r.id_client_expediteur}` : ""}`}
      fields={[
        { key: "email", label: "Email", type: "email" },
        { key: "mot_de_passe", label: "Password (8 characters or more)", type: "password" },
        { key: "role", label: "Role", select: ["GESTIONNAIRE", "LIVREUR", "CLIENT"].map((r) => ({ value: r, label: r })) },
        { key: "id_livreur", label: "Courier id (for a LIVREUR)", number: true, optional: true },
        { key: "id_client_expediteur", label: "Client id (for a CLIENT)", number: true, optional: true },
      ]}
    />
  );
}

function ChatLog() {
  const [page, setPage] = useState(1);
  const list = useList("/chatbot/echanges", { page, size: 10 });
  const box = useRef(null);
  useBubbles(box, list.data ? list.data.items.map((e) => e.id).join() : "");
  return (
    <section>
      <ErrorText>{list.error}</ErrorText>
      {!list.data && !list.error && <Ghosts n={3} />}
      {list.data && (
        <>
          {!list.data.items.length && <Empty title="No question asked yet." text="When someone asks the assistant, the conversation is filed here." stamp="Silent" />}
          <div className="transcript" data-lenis-prevent ref={box} hidden={!list.data.items.length}>
            {list.data.items.map((e) => (
              <div className="exchange" key={e.id}>
                <div className="exchange-meta mono">
                  <span>{new Date(e.date_creation).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                  {e.numero_suivi ? <Link to={`/suivi/${e.numero_suivi}`}>{e.numero_suivi}</Link> : <span className="muted">no parcel</span>}
                </div>
                <p className="bubble-q">{e.question}</p>
                <div className="bubble-a paper-noise"><span className="ink-mono">Assistant</span><p>{e.reponse}</p></div>
              </div>
            ))}
          </div>
          <Pager page={page} setPage={setPage} pages={list.data.pages} />
        </>
      )}
    </section>
  );
}
