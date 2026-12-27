import Arrow from "../components/Arrow";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import ColisRows from "../components/ColisRows";
import { Chips, Desk, Empty, Ghosts, PaperField, useTearNotch } from "../components/dash/kit";
import { Unfold, foldAway } from "../components/dash/fx";
import { Barcode, Stamp, Ticket } from "../components/paper";
import { Button, ErrorText, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";

const FILTERS = [["", "All"], ["EN_COURS", "In progress"], ["LIVRE", "Delivered"]];
const PRIOS = [["BASSE", "Low", "no rush"], ["NORMALE", "Normal", "usual"], ["HAUTE", "Rush", "first in line"]];
const EMPTY = { description: "", poids: "", ville_destination: "", priorite: "NORMALE", id_zone: "", nom: "", prenom: "", telephone: "", email: "", adresse: "" };

export default function ClientView({ user }) {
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
  const way = useTearNotch();
  const wbBox = useRef(null);

  const loadTallies = async () => {
    const n = (e) => api(`/clients/${user.id_client_expediteur}/colis?etat=${e}&size=1`).then((r) => r.total);
    const [going, done] = await Promise.all([n("EN_COURS"), n("LIVRE")]);
    return [{ label: "In progress", value: going, tone: "blue" }, { label: "Delivered", value: done, tone: "green" }];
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
    if (created) { await foldAway(wbBox.current); setForm(EMPTY); setSent(created); setOpen(false); setPage(1); setTick((t) => t + 1); list.reload(); }
  }

  return (
    <>
      <Desk load={loadTallies} tick={tick} label="Parcel tallies" />
      <section>
        <Button solid arrow aria-expanded={open} onClick={() => { setOpen(!open); setSent(null); }}>{open ? "Close the waybill" : "Send a parcel"}</Button>

        {sent && (
          <Unfold style={{ marginTop: "2rem" }} role="status" from={0.3}>
            <Ticket className="registered" plain>
              <div className="reg-grid">
                <div>
                  <span className="ink-mono">Waybill filed</span>
                  <p className="ink-serif reg-no">{sent.numero_suivi}</p>
                  <p className="ink-script">thank you, it is on the desk.</p>
                  <div className="reg-actions">
                    <Link className="pbtn solid" to={`/suivi/${sent.numero_suivi}`}>Track it <span aria-hidden="true"><Arrow dir="ne" /></span></Link>
                    <button type="button" className="pbtn" onClick={() => { setOpen(true); setSent(null); }}>Send another</button>
                  </div>
                </div>
                <div className="reg-side">
                  <LateStamp>Registered</LateStamp>
                  <div className="reg-bar"><Barcode value={sent.numero_suivi} label={false} /></div>
                </div>
              </div>
            </Ticket>
          </Unfold>
        )}

        {open && (
          <Unfold innerRef={wbBox}>
          <Ticket tape className="waybill" ref={way} style={{ marginTop: "2rem" }}>
            <form onSubmit={send}>
              <div className="wb-head">
                <div>
                  <span className="ink-mono">Telos waybill</span>
                  <p className="ink-serif wb-title">New parcel</p>
                </div>
                <div className="wb-bar"><Barcode value="TELOS-NEW-WAYBILL" label={false} /></div>
              </div>

              <div className="wb-half">
                <span className="wb-tag ink-mono">From you</span>
                <div className="pf-grid">
                  <PaperField label="Description" value={form.description} onChange={set("description")} required />
                  <PaperField label="Weight (kg)" type="number" step="0.01" min="0.01" value={form.poids} onChange={set("poids")} required />
                  <PaperField label="Zone" as="select" value={form.id_zone} onChange={set("id_zone")} required options={(zones.data?.items ?? []).map((z) => ({ value: z.id, label: `${z.nom} ${z.code_postal}` }))} />
                </div>
                <fieldset className="prio-set">
                  <legend className="ink-mono">Priority</legend>
                  {PRIOS.map(([v, l, note]) => (
                    <label key={v} className={`prio-opt ${v.toLowerCase()}${form.priorite === v ? " on" : ""}`}>
                      <input type="radio" name="priorite" value={v} checked={form.priorite === v} onChange={set("priorite")} />
                      <span className="prio-stamp">{l}</span>
                      <span className="prio-note">{note}</span>
                    </label>
                  ))}
                </fieldset>
              </div>

              <hr className="tear" />

              <div className="wb-half">
                <span className="wb-tag ink-mono">To the receiver</span>
                <div className="pf-grid">
                  <PaperField label="First name" value={form.prenom} onChange={set("prenom")} required />
                  <PaperField label="Last name" value={form.nom} onChange={set("nom")} required />
                  <PaperField label="Phone" value={form.telephone} onChange={set("telephone")} required />
                  <PaperField label="Email" type="email" value={form.email} onChange={set("email")} required />
                  <PaperField label="Address" value={form.adresse} onChange={set("adresse")} required />
                  <PaperField label="Destination city" value={form.ville_destination} onChange={set("ville_destination")} required />
                </div>
                <div className="slip-foot-row">
                  <ErrorText>{error}</ErrorText>
                  <button className="pbtn solid big" disabled={busy}>Register the parcel</button>
                </div>
              </div>
            </form>
          </Ticket>
          </Unfold>
        )}
      </section>

      <section className="section">
        <span className="label mono muted">Your parcels</span>
        <div style={{ margin: "1rem 0 1.6rem" }}>
          <Chips label="Show parcels" options={FILTERS} value={etat} onChange={(v) => { setEtat(v); setPage(1); }} />
        </div>
        <ErrorText>{list.error}</ErrorText>
        {!list.data && !list.error && <Ghosts />}
        {list.data && (
          <div>
            <ColisRows items={list.data.items}
              empty={<Empty title="No parcels here yet." text={etat ? "Nothing matches this filter. Try All." : "Send your first one above."} />} />
            <Pager page={page} setPage={setPage} pages={list.data.pages} />
          </div>
        )}
      </section>
    </>
  );
}

/** The REGISTERED stamp waits for the slip to unfold, then slams. */
function LateStamp({ children }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 320); return () => clearTimeout(t); }, []);
  return on ? <Stamp big now thump rotate={-8}>{children}</Stamp> : <span className="stamp big" style={{ visibility: "hidden", "--r": "-8deg" }}>{children}</span>;
}
