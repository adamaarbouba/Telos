import { useState } from "react";
import { Link } from "react-router-dom";
import { Reveal, SplitTitle } from "./motion";
import { Stamp, statusTone } from "./paper";
import Arrow from "./Arrow";

export function PageHead({ back, meta, title, script, children }) {
  return (
    <header className="head">
      {back && <Link className="back mono" to={back.to}><Arrow dir="w" /> {back.label}</Link>}
      <div className="meta mono">{meta}</div>
      <SplitTitle text={title} script={script} />
      {children && <Reveal delay={0.3}><p className="lead">{children}</p></Reveal>}
    </header>
  );
}

export function Button({ children, solid, small, danger, arrow, className, ...props }) {
  const classes = ["pill", solid && "solid", small && "small", danger && "danger", className].filter(Boolean).join(" ");
  return (
    <button className={classes} {...props}>
      {children}
      {arrow && <span className="arrow"><Arrow dir="ne" /></span>}
    </button>
  );
}

export function Field({ label, as, options, blank = "Choose", children, ...props }) {
  return (
    <label className="field">
      <span className="label">{label}</span>
      {as === "select" ? (
        <select {...props}>
          <option value="">{blank}</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input {...props} />
      )}
      {children}
    </label>
  );
}

/** A parcel status as a small ink stamp on the dark desk. */
export function Status({ value }) {
  return <Stamp onDark small rotate={0} tone={statusTone(value)}>{value.replace("_", " ")}</Stamp>;
}

export const ErrorText = ({ children }) => (children ? <p className="error" role="alert">{children}</p> : null);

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
  if (pages <= 1) return null;
  return (
    <div className="pager mono">
      <Button small disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
      <span>{page} / {pages}</span>
      <Button small disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
    </div>
  );
}
