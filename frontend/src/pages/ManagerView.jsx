import { useState } from "react";
import { api } from "../api";
import ColisRows from "../components/ColisRows";
import { Reveal } from "../components/motion";
import { Button, ErrorText, Field, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";
import Resource from "./Resource";

const STATUTS = ["CREE", "COLLECTE", "EN_STOCK", "EN_TRANSIT", "LIVRE"];
const TABS = ["Parcels", "Couriers", "Clients", "Zones", "Accounts", "Chatbot"];

export default function ManagerView() {
  const [tab, setTab] = useState("Parcels");
  return (
    <>
      <div className="tabs">
        {TABS.map((t) => <Button key={t} small className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</Button>)}
      </div>
      {tab === "Parcels" && <Parcels />}
      {tab === "Couriers" && <Couriers />}
      {tab === "Clients" && <Clients />}
      {tab === "Zones" && <Zones />}
      {tab === "Accounts" && <Accounts />}
      {tab === "Chatbot" && <ChatLog />}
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
    run(async () => { await api(`/colis/${c.id}/livreur`, { method: "PUT", body: { id_livreur: Number(id) } }); await list.reload(); });
  const toggleHistory = (c) =>
    run(async () => setHistory({ ...history, [c.id]: history[c.id] ? null : await api(`/colis/${c.id}/historique`) }));

  const actions = (c) => (
    <>
      <select aria-label="Assign a livreur" className="mono" value={c.id_livreur ?? ""} disabled={busy || c.statut === "LIVRE"}
        onChange={(e) => e.target.value && assign(c, e.target.value)} style={{ background: "transparent", border: "1px solid var(--line)", borderRadius: 999, padding: "0.4rem 0.8rem" }}>
        <option value="" style={{ background: "#0b0b0e" }}>Assign a livreur</option>
        {(livreurs.data?.items ?? []).map((l) => <option key={l.id} value={l.id} style={{ background: "#0b0b0e" }}>{l.prenom} {l.nom}</option>)}
      </select>
      <Button small onClick={() => toggleHistory(c)}>{history[c.id] ? "Hide history" : "History"}</Button>
    </>
  );
  const extra = (c) => history[c.id] && (
    <div className="row-extra sub mono">
      {history[c.id].map((h, i) => <div key={i}>{h.statut} · {new Date(h.date_changement).toLocaleString("en-GB")}{h.commentaire ? ` · ${h.commentaire}` : ""}</div>)}
    </div>
  );

  return (
    <section>
      <div className="form-grid">
        <Field label="Search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Number, city, description" />
        <Field label="Status" as="select" blank="All" value={statut} onChange={(e) => { setStatut(e.target.value); setPage(1); }} options={STATUTS.map((s) => ({ value: s, label: s }))} />
      </div>
      <ErrorText>{error || list.error}</ErrorText>
      {list.data && (
        <Reveal>
          <ColisRows items={list.data.items} actions={actions} extra={extra} />
          <Pager page={page} setPage={setPage} pages={list.data.pages} />
        </Reveal>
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
  return (
    <section>
      <ErrorText>{list.error}</ErrorText>
      {list.data && (
        <>
          {!list.data.items.length && <p className="empty">No question asked yet.</p>}
          <div className="rows">
            {list.data.items.map((e) => (
              <div className="row" key={e.id}>
                <div><div className="name">{e.question}</div><div className="sub">{e.reponse}</div></div>
                <div className="sub mono">{e.numero_suivi ?? "no parcel"} · {new Date(e.date_creation).toLocaleString("en-GB")}</div>
              </div>
            ))}
          </div>
          <Pager page={page} setPage={setPage} pages={list.data.pages} />
        </>
      )}
    </section>
  );
}
