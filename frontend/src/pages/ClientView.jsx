import { useState } from "react";
import { api } from "../api";
import ColisRows from "../components/ColisRows";
import { Reveal } from "../components/motion";
import { Button, ErrorText, Field, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";

const FILTERS = [["", "All"], ["EN_COURS", "In progress"], ["LIVRE", "Delivered"]];
const EMPTY = { description: "", poids: "", ville_destination: "", priorite: "NORMALE", id_zone: "", nom: "", prenom: "", telephone: "", email: "", adresse: "" };

export default function ClientView({ user }) {
  const [etat, setEtat] = useState("");
  const [page, setPage] = useState(1);
  const list = useList(`/clients/${user.id_client_expediteur}/colis`, { etat, page, size: 10 });
  const zones = useList("/zones", { size: 100 });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [sent, setSent] = useState(false);
  const { error, busy, run } = useAction();
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function send(e) {
    e.preventDefault();
    const done = await run(async () => {
      const dest = await api("/destinataires", { method: "POST", body: { nom: form.nom, prenom: form.prenom, telephone: form.telephone, email: form.email, adresse: form.adresse } });
      await api(`/clients/${user.id_client_expediteur}/colis`, {
        method: "POST",
        body: { description: form.description, poids: form.poids, ville_destination: form.ville_destination, priorite: form.priorite, id_zone: Number(form.id_zone), id_destinataire: dest.id },
      });
      return true;
    });
    if (done) { setForm(EMPTY); setSent(true); setOpen(false); setPage(1); list.reload(); }
  }

  return (
    <>
      <section>
        <Button solid arrow onClick={() => { setOpen(!open); setSent(false); }}>{open ? "Close" : "Send a parcel"}</Button>
        {sent && <p className="thanks">Parcel registered, thank you.</p>}
        {open && (
          <form onSubmit={send} style={{ marginTop: "2.5rem" }}>
            <span className="label mono muted">The parcel</span>
            <div className="form-grid" style={{ marginTop: "1rem" }}>
              <Field label="Description" value={form.description} onChange={set("description")} required />
              <Field label="Weight (kg)" type="number" step="0.01" min="0.01" value={form.poids} onChange={set("poids")} required />
              <Field label="Destination city" value={form.ville_destination} onChange={set("ville_destination")} required />
              <Field label="Priority" as="select" value={form.priorite} onChange={set("priorite")} options={["BASSE", "NORMALE", "HAUTE"].map((v) => ({ value: v, label: v }))} />
              <Field label="Zone" as="select" value={form.id_zone} onChange={set("id_zone")} required options={(zones.data?.items ?? []).map((z) => ({ value: z.id, label: `${z.nom} ${z.code_postal}` }))} />
            </div>
            <span className="label mono muted">Who receives it</span>
            <div className="form-grid" style={{ marginTop: "1rem" }}>
              <Field label="Last name" value={form.nom} onChange={set("nom")} required />
              <Field label="First name" value={form.prenom} onChange={set("prenom")} required />
              <Field label="Phone" value={form.telephone} onChange={set("telephone")} required />
              <Field label="Email" type="email" value={form.email} onChange={set("email")} required />
              <Field label="Address" value={form.adresse} onChange={set("adresse")} required />
            </div>
            <ErrorText>{error}</ErrorText>
            <Button solid arrow disabled={busy}>Register the parcel</Button>
          </form>
        )}
      </section>

      <section className="section">
        <span className="label mono muted">Your parcels</span>
        <div className="tabs">
          {FILTERS.map(([value, label]) => (
            <Button key={value} small className={etat === value ? "on" : ""} onClick={() => { setEtat(value); setPage(1); }}>{label}</Button>
          ))}
        </div>
        <ErrorText>{list.error}</ErrorText>
        {list.data && (
          <Reveal>
            <ColisRows items={list.data.items} />
            <Pager page={page} setPage={setPage} pages={list.data.pages} />
          </Reveal>
        )}
      </section>
    </>
  );
}
