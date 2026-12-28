import { useRef, useState } from "react";
import { api } from "../api";
import { Collapsible, Empty, FormField, Skeleton } from "../components/dash/kit";
import { useConfirm } from "../components/dash/Confirm";
import { collapse } from "../components/dash/fx";
import { Button, ErrorText, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";

/** A list with an inline "add" form and a delete button, for any simple resource. */
export default function Resource({ path, noun, title, sub, fields, canDelete = true }) {
  const [page, setPage] = useState(1);
  const list = useList(path, { page, size: 10 });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const { error, busy, run } = useAction();
  const [ask, confirmNode] = useConfirm();
  const table = useRef(null);

  async function add(e) {
    e.preventDefault();
    const body = {};
    for (const f of fields) {
      if (f.when && !f.when(form)) continue;
      const value = form[f.key] ?? "";
      if (value === "" && f.optional) continue;
      body[f.key] = f.number ? Number(value) : value;
    }
    const done = await run(async () => { await api(path, { method: "POST", body }); return true; });
    if (done) { setForm({}); setOpen(false); setPage(1); list.reload(); }
  }

  const remove = async (row) => {
    const sure = await ask({ title: `Delete this ${noun}?`, text: `${title(row)} will be removed. This cannot be undone.`, yes: "Delete", no: "Cancel" });
    if (!sure) return;
    run(async () => {
      await api(`${path}/${row.id}`, { method: "DELETE" });
      await collapse(table.current?.querySelector(`[data-rid="${row.id}"]`));
      await list.reload();
    });
  };

  return (
    <section>
      {confirmNode}
      <Button solid onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Close" : `Add ${noun}`}</Button>
      <Collapsible open={open}>
        <form className="card form-card" onSubmit={add}>
          <h2 className="card-title">New {noun}</h2>
          <div className="ff-grid">
            {fields.filter((f) => !f.when || f.when(form)).map((f) => (
              <FormField key={f.key} label={f.label} type={f.type ?? "text"} as={f.select ? "select" : undefined} options={f.select}
                value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} required={!f.optional} />
            ))}
          </div>
          <div className="form-foot">
            <ErrorText>{error}</ErrorText>
            <button className="btn solid" disabled={busy}>Save {noun}</button>
          </div>
        </form>
      </Collapsible>
      {!open && <ErrorText>{error}</ErrorText>}
      <ErrorText>{list.error}</ErrorText>
      {!list.data && !list.error && <Skeleton n={5} />}
      {list.data && (
        <div>
          {list.data.items.length ? (
            <div className="dtable" role="list" ref={table}>
              {list.data.items.map((r, i) => (
                <div className="lrow" role="listitem" key={r.id} data-rid={r.id} style={{ "--i": Math.min(i, 10) }}>
                  <span className="lno">#{r.id}</span>
                  <div className="lbody"><div className="lname">{title(r)}</div><div className="lsub">{sub(r)}</div></div>
                  {canDelete && <button type="button" className="btn small danger" disabled={busy} onClick={() => remove(r)} aria-label={`Delete ${noun} ${title(r)}`}>Delete</button>}
                </div>
              ))}
            </div>
          ) : (
            <Empty title={`No ${noun} yet.`} text={`Use the button above to add the first one.`} />
          )}
          <Pager page={page} setPage={setPage} pages={list.data.pages} />
        </div>
      )}
    </section>
  );
}
