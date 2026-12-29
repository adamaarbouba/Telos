import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "../../i18n";

/** An in-app replacement for window.confirm.
 *  const [ask, confirmNode] = useConfirm();   if (!(await ask({ title, text, yes }))) return;   ...render {confirmNode} */
export function useConfirm() {
  const [req, setReq] = useState(null);
  const ask = useCallback((opts) => new Promise((resolve) => setReq({ ...opts, resolve })), []);
  const close = (answer) => { req.resolve(answer); setReq(null); };
  return [ask, req ? <ConfirmDialog {...req} onAnswer={close} /> : null];
}

function ConfirmDialog({ title, text, yes, no, onAnswer }) {
  const { t } = useI18n();
  title = title ?? t("confirm.defaultTitle");
  yes = yes ?? t("confirm.yes");
  no = no ?? t("confirm.no");
  const cancel = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    cancel.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onAnswer(false);
      if (e.key === "Tab") { // keep focus inside the dialog
        const btns = [...document.querySelectorAll(".modal button")];
        const i = btns.indexOf(document.activeElement);
        e.preventDefault();
        btns[(i + (e.shiftKey ? btns.length - 1 : 1)) % btns.length].focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onAnswer(false)}>
      <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-t" aria-describedby={text ? "confirm-d" : undefined}>
        <h3 id="confirm-t">{title}</h3>
        {text && <p id="confirm-d">{text}</p>}
        <div className="modal-actions">
          <button type="button" className="btn" ref={cancel} onClick={() => onAnswer(false)}>{no}</button>
          <button type="button" className="btn danger-solid" onClick={() => onAnswer(true)}>{yes}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
