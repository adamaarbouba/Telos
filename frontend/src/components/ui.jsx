import { useState } from "react";
import Icon, { Arrow } from "./Icon";
import { useI18n } from "../i18n";

/** Dashboard page header: small role label and email, a plain title, one line of text. */
export function PageHead({ meta, title, children }) {
  return (
    <header className="dhead">
      <div className="dhead-meta">{meta}</div>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </header>
  );
}

export function Button({ children, solid, small, danger, arrow, className, ...props }) {
  const classes = ["btn", solid && "solid", small && "small", danger && "danger", className].filter(Boolean).join(" ");
  return (
    <button className={classes} {...props}>
      {children}
      {arrow && <span aria-hidden="true"><Arrow dir="ne" /></span>}
    </button>
  );
}

export const ErrorText = ({ children }) => (children ? <p className="error" role="alert"><Icon name="alert" size={15} className="ico-lead" />{children}</p> : null);

/** Run an async action and keep its error and loading state. */
export function useAction() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function run(fn) {
    setBusy(true);
    setError("");
    try {
      return await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return { error, busy, run, setError };
}

export function Pager({ page, setPage, pages }) {
  const { t } = useI18n();
  if (pages <= 1) return null;
  return (
    <div className="pager">
      <Button small disabled={page <= 1} onClick={() => setPage(page - 1)}>{t("common.previous")}</Button>
      <span>{page} / {pages}</span>
      <Button small disabled={page >= pages} onClick={() => setPage(page + 1)}>{t("common.next")}</Button>
    </div>
  );
}
