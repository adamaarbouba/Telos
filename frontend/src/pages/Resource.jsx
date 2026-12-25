import { useState } from "react";
import { api } from "../api";
import { Reveal } from "../components/motion";
import { Button, ErrorText, Field, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";

/** A list with a small "add" form and a delete button, for any simple resource. */
export default function Resource({ path, noun, title, sub, fields, canDelete = true }) {
  const [page, setPage] = useState(1);
  const list = useList(path, { page, size: 10 });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const { error, busy, run } = useAction();

  async function add(e) {
    e.preventDefault();
    const body = {};
    for (const f of fields) {
      const value = form[f.key] ?? "";
      if (value === "" && f.optional) continue;
      body[f.key] = f.number ? Number(value) : value;
    }
    const done = await run(async () => { await api(path, { method: "POST", body }); return true; });
    if (done) { setForm({}); setOpen(false); setPage(1); list.reload(); }
  }

  const remove = (row) => {
    if (!window.confirm(`Delete this ${noun}?`)) return;
    run(async () => { await api(`${path}/${row.id}`, { method: "DELETE" }); await list.reload(); });
  };

  return (
    <section>
      <Button solid arrow onClick={() => setOpen(!open)}>{open ? "Close" : `Add a ${noun}`}</Button>
      {open && (
        <form onSubmit={add} style={{ marginTop: "2rem" }}>
          <div className="form-grid">
            {fields.map((f) => (
              <Field key={f.key} label={f.label} type={f.type ?? "text"} as={f.select ? "select" : undefined} options={f.select}
                value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} required={!f.optional} />
            ))}
          </div>
          <Button solid disabled={busy}>Save</Button>
        </form>
      )}
      <ErrorText>{error || list.error}</ErrorText>
      {list.data && (
        <Reveal>
          <div className="rows" style={{ marginTop: "2rem" }}>
            {list.data.items.map((r) => (
              <div className="row" key={r.id}>
                <div><div className="name">{title(r)}</div><div className="sub">{sub(r)}</div></div>
                <div className="sub mono">#{r.id}</div>
                <span />
                <div className="actions">
                  {canDelete && <Button small danger disabled={busy} onClick={() => remove(r)}>Delete</Button>}
                </div>
              </div>
            ))}
          </div>
          {!list.data.items.length && <p className="empty">Nothing here yet.</p>}
          <Pager page={page} setPage={setPage} pages={list.data.pages} />
        </Reveal>
      )}
    </section>
  );
}
