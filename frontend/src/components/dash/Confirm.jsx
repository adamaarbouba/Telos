import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Stamp } from "../paper";

/** An in-app replacement for window.confirm: a kraft slip over a dimmed desk.
 *  const [ask, confirmNode] = useConfirm();   if (!(await ask({ title, text, yes }))) return;   ...render {confirmNode} */
export function useConfirm() {
  const [req, setReq] = useState(null);
  const ask = useCallback((opts) => new Promise((resolve) => setReq({ ...opts, resolve })), []);
  const close = (answer) => { req.resolve(answer); setReq(null); };
  return [ask, req ? <ConfirmSlip {...req} onAnswer={close} /> : null];
}

function ConfirmSlip({ title = "Are you sure?", text, yes = "Delete", no = "Keep it", onAnswer }) {
  const keep = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    keep.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onAnswer(false);
      if (e.key === "Tab") { // keep focus inside the slip
        const btns = [...document.querySelectorAll(".confirm-slip button")];
        const i = btns.indexOf(document.activeElement);
        e.preventDefault();
        btns[(i + (e.shiftKey ? btns.length - 1 : 1)) % btns.length].focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return createPortal(
    <div className="confirm-scrim" onMouseDown={(e) => e.target === e.currentTarget && onAnswer(false)}>
      <div className="ticket confirm-slip" role="alertdialog" aria-modal="true" aria-labelledby="confirm-t" aria-describedby="confirm-d">
        <div className="confirm-mark"><Stamp small tone="red" rotate={-7}>Careful</Stamp></div>
        <h3 id="confirm-t">{title}</h3>
        {text && <p id="confirm-d">{text}</p>}
        <hr className="tear" />
        <div className="confirm-actions">
          <button type="button" className="pbtn" ref={keep} onClick={() => onAnswer(false)}>{no}</button>
          <button type="button" className="pbtn solid danger-solid" onClick={() => onAnswer(true)}>{yes}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
