import { useRef, useState } from "react";
import { api } from "../api";
import { Empty, Ghosts, PaperField, useTearNotch } from "../components/dash/kit";
import { useConfirm } from "../components/dash/Confirm";
import { Unfold, foldAway, tearOff, useListMotion } from "../components/dash/fx";
import { Ticket } from "../components/paper";
import { Button, ErrorText, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";

/** A ledger with a small "add" slip and a delete button, for any simple resource. */
export default function Resource({ path, noun, title, sub, fields, canDelete = true }) {
  const [page, setPage] = useState(1);
  const list = useList(path, { page, size: 10 });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const { error, busy, run } = useAction();
  const [ask, confirmNode] = useConfirm();
  const slip = useTearNotch();
  const slipBox = useRef(null);
  const ledger = useRef(null);
  useListMotion(ledger, list.data ? list.data.items.map((r) => r.id) : []);

  async function add(e) {
    e.preventDefault();
    const body = {};
    for (const f of fields) {
      const value = form[f.key] ?? "";
      if (value === "" && f.optional) continue;
      body[f.key] = f.number ? Number(value) : value;
    }
    const done = await run(async () => { await api(path, { method: "POST", body }); return true; });
    if (done) await foldAway(slipBox.current);
    if (done) { setForm({}); setOpen(false); setPage(1); list.reload(); }
  }

  const remove = async (row) => {
    const sure = await ask({ title: `Delete this ${noun}?`, text: `${title(row)} will be removed from the ledger. This cannot be undone.`, yes: "Delete", no: "Keep it" });
    if (!sure) return;
    run(async () => {
      await api(`${path}/${row.id}`, { method: "DELETE" });
      await tearOff(ledger.current?.querySelector(`[data-rid="${row.id}"]`));
      await list.reload();
    });
  };

  return (
    <section>
      {confirmNode}
      <Button solid arrow onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Close" : `Add a ${noun}`}</Button>
      {open && (
        <Unfold innerRef={slipBox}>
        <Ticket className="add-slip" ref={slip} style={{ marginTop: "1.8rem" }}>
          <form onSubmit={add}>
            <div className="slip-title"><span className="ink-mono">New {noun}</span><span className="ink-script">fill in the blanks</span></div>
            <div className="pf-grid">
              {fields.map((f) => (
                <PaperField key={f.key} label={f.label} type={f.type ?? "text"} as={f.select ? "select" : undefined} options={f.select}
                  value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} required={!f.optional} />
              ))}
            </div>
            <hr className="tear" />
            <div className="slip-foot-row">
              <ErrorText>{error}</ErrorText>
              <button className="pbtn solid" disabled={busy}>Save {noun}</button>
            </div>
          </form>
        </Ticket>
        </Unfold>
      )}
      {!open && <ErrorText>{error}</ErrorText>}
      <ErrorText>{list.error}</ErrorText>
      {!list.data && !list.error && <Ghosts n={5} />}
      {list.data && (
        <div>
          {list.data.items.length ? (
            <div className="ledger" role="list" ref={ledger}>
              {list.data.items.map((r) => (
                <div className="lrow" role="listitem" key={r.id} data-rid={r.id}>
                  <span className="lno">#{r.id}</span>
                  <div className="lbody"><div className="lname">{title(r)}</div><div className="lsub">{sub(r)}</div></div>
                  {canDelete && <button type="button" className="pbtn danger" disabled={busy} onClick={() => remove(r)} aria-label={`Delete ${noun} ${title(r)}`}>Delete</button>}
                </div>
              ))}
            </div>
          ) : (
            <Empty title={`No ${noun} on file.`} text="The page is blank. Add the first line above." stamp="Blank" />
          )}
          <Pager page={page} setPage={setPage} pages={list.data.pages} />
        </div>
      )}
    </section>
  );
}
