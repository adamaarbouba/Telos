import { useRef, useState } from "react";
import { api } from "../api";
import { Collapsible, Empty, FormField, Skeleton } from "../components/dash/kit";
import { useConfirm } from "../components/dash/Confirm";
import { collapse } from "../components/dash/fx";
import { Button, ErrorText, Pager, useAction } from "../components/ui";
import { useList } from "../hooks";
import { useI18n } from "../i18n";

/** A list with an inline "add" form and a delete button, for any simple resource. */
export default function Resource({ path, noun, title, sub, fields, canDelete = true }) {
  const { t } = useI18n();
  const r = (k, vars) => t(`resource.${noun}.${k}`, vars);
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
    const sure = await ask({ title: r("deleteTitle"), text: t("confirm.deleteText", { name: title(row) }), yes: t("confirm.yes"), no: t("confirm.no") });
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
      <Button solid onClick={() => setOpen(!open)} aria-expanded={open}>{open ? t("resource.close") : r("add")}</Button>
      <Collapsible open={open}>
        <form className="card form-card" onSubmit={add}>
          <h2 className="card-title">{r("new")}</h2>
          <div className="ff-grid">
            {fields.filter((f) => !f.when || f.when(form)).map((f) => (
              <FormField key={f.key} label={f.label} type={f.type ?? "text"} as={f.select ? "select" : undefined} options={f.select}
                value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} required={!f.optional} />
            ))}
          </div>
          <div className="form-foot">
            <ErrorText>{error}</ErrorText>
            <button className="btn solid" disabled={busy}>{r("save")}</button>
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
              {list.data.items.map((row, i) => (
                <div className="lrow" role="listitem" key={row.id} data-rid={row.id} style={{ "--i": Math.min(i, 10) }}>
                  <span className="lno">#{row.id}</span>
                  <div className="lbody"><div className="lname">{title(row)}</div><div className="lsub">{sub(row)}</div></div>
                  {canDelete && <button type="button" className="btn small danger" disabled={busy} onClick={() => remove(row)} aria-label={r("deleteAria", { name: title(row) })}>{t("common.delete")}</button>}
                </div>
              ))}
            </div>
          ) : (
            <Empty title={r("empty")} text={t("resource.emptyText")} />
          )}
          <Pager page={page} setPage={setPage} pages={list.data.pages} />
        </div>
      )}
    </section>
  );
}
