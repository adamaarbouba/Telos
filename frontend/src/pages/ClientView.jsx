import { Arrow } from "../components/Icon";
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import ColisRows from "../components/ColisRows";
import { Chips, Collapsible, Empty, FormField, Skeleton, Tallies } from "../components/dash/kit";
import { Button, ErrorText, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";
import { useI18n } from "../i18n";

const PRIOS = [["BASSE", "client.prioLow", "client.prioLowNote"], ["NORMALE", "client.prioNormal", "client.prioNormalNote"], ["HAUTE", "client.prioHigh", "client.prioHighNote"]];
const EMPTY = { description: "", poids: "", ville_destination: "", priorite: "NORMALE", id_zone: "", nom: "", prenom: "", telephone: "", email: "", adresse: "" };

export default function ClientView({ user }) {
  const { t } = useI18n();
  const FILTERS = [["", t("client.filterAll")], ["EN_COURS", t("client.inProgress")], ["LIVRE", t("client.delivered")]];
  const [etat, setEtat] = useState("");
  const [page, setPage] = useState(1);
  const list = useList(`/clients/${user.id_client_expediteur}/colis`, { etat, page, size: 10 });
  const zones = useList("/zones", { size: 100 });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [sent, setSent] = useState(null);
  const [tick, setTick] = useState(0);
  const { error, busy, run } = useAction();
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const loadTallies = async () => {
    const n = (e) => api(`/clients/${user.id_client_expediteur}/colis?etat=${e}&size=1`).then((r) => r.total);
    const [going, done] = await Promise.all([n("EN_COURS"), n("LIVRE")]);
    return [{ label: "client.inProgress", value: going, tone: "info" }, { label: "client.delivered", value: done, tone: "ok" }];
  };

  async function send(e) {
    e.preventDefault();
    const created = await run(async () => {
      const dest = await api("/destinataires", { method: "POST", body: { nom: form.nom, prenom: form.prenom, telephone: form.telephone, email: form.email, adresse: form.adresse } });
      return api(`/clients/${user.id_client_expediteur}/colis`, {
        method: "POST",
        body: { description: form.description, poids: form.poids, ville_destination: form.ville_destination, priorite: form.priorite, id_zone: Number(form.id_zone), id_destinataire: dest.id },
      });
    });
    if (created) { setForm(EMPTY); setSent(created); setOpen(false); setPage(1); setTick((t) => t + 1); list.reload(); }
  }

  return (
    <>
      <Tallies load={loadTallies} tick={tick} label={t("client.totalsLabel")} n={2} />
      <section>
        <Button solid aria-expanded={open} onClick={() => { setOpen(!open); setSent(null); }}>{open ? t("client.closeForm") : t("client.sendParcel")}</Button>

        {sent && (
          <div className="card success fade-in" role="status">
            <span className="card-label">{t("client.registered")}</span>
            <p className="success-no">{sent.numero_suivi}</p>
            <p className="success-text">{t("client.keepNumber")}</p>
            <div className="card-actions">
              <Link className="btn solid" to={`/suivi/${sent.numero_suivi}`}>{t("client.trackParcel")} <Arrow dir="ne" /></Link>
              <button type="button" className="btn" onClick={() => { setOpen(true); setSent(null); }}>{t("client.sendAnother")}</button>
            </div>
          </div>
        )}

        <Collapsible open={open}>
          <form className="card form-card" onSubmit={send}>
            <h2 className="card-title">{t("client.newParcel")}</h2>

            <fieldset className="form-block">
              <legend>{t("client.legendParcel")}</legend>
              <div className="ff-grid">
                <FormField label={t("common.description")} value={form.description} onChange={set("description")} required />
                <FormField label={t("client.weight")} type="number" step="0.01" min="0.01" value={form.poids} onChange={set("poids")} required />
                <FormField label={t("common.zone")} as="select" value={form.id_zone} onChange={set("id_zone")} required options={(zones.data?.items ?? []).map((z) => ({ value: z.id, label: `${z.nom} ${z.code_postal}` }))} />
              </div>
              <div className="seg" role="radiogroup" aria-label={t("common.priority")}>
                {PRIOS.map(([v, l, note]) => (
                  <label key={v} className={`seg-opt ${v.toLowerCase()}${form.priorite === v ? " on" : ""}`}>
                    <input type="radio" name="priorite" value={v} checked={form.priorite === v} onChange={set("priorite")} />
                    <span className="seg-name">{t(l)}</span>
                    <span className="seg-note">{t(note)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="form-block">
              <legend>{t("client.legendReceiver")}</legend>
              <div className="ff-grid">
                <FormField label={t("client.receiverFirstName")} value={form.prenom} onChange={set("prenom")} required />
                <FormField label={t("client.receiverLastName")} value={form.nom} onChange={set("nom")} required />
                <FormField label={t("common.phone")} value={form.telephone} onChange={set("telephone")} required />
                <FormField label={t("common.email")} type="email" value={form.email} onChange={set("email")} required />
                <FormField label={t("common.address")} value={form.adresse} onChange={set("adresse")} required />
                <FormField label={t("client.destinationCity")} value={form.ville_destination} onChange={set("ville_destination")} required />
              </div>
            </fieldset>

            <div className="form-foot">
              <ErrorText>{error}</ErrorText>
              <button className="btn solid" disabled={busy}>{t("client.register")}</button>
            </div>
          </form>
        </Collapsible>
      </section>

      <section className="dsection">
        <div className="section-bar">
          <h2 className="section-title">{t("client.yourParcels")}</h2>
          <Chips label={t("client.showParcels")} options={FILTERS} value={etat} onChange={(v) => { setEtat(v); setPage(1); }} />
        </div>
        <ErrorText>{list.error}</ErrorText>
        {!list.data && !list.error && <Skeleton />}
        {list.data && (
          <div>
            <ColisRows items={list.data.items}
              empty={<Empty title={t("client.emptyTitle")} text={etat ? t("client.emptyFiltered") : t("client.emptyFirst")} />} />
            <Pager page={page} setPage={setPage} pages={list.data.pages} />
          </div>
        )}
      </section>
    </>
  );
}
