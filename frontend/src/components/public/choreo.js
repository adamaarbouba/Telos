import { reduced } from "../motion";

/* Plans the box-flap route transition. Called while Layout renders, so it must be idempotent
   per pathname (React may render twice). Pages read `flapDelay()` to start after the peel begins. */
let seen = false;
try { seen = !!sessionStorage.getItem("telos-flap"); sessionStorage.setItem("telos-flap", "1"); } catch { /* no storage */ }

let lastPath = null;
let plan = { run: false, hold: 0, peel: 0, delay: 0 };

export function planFlap(path) {
  if (path === lastPath) return plan;
  const first = lastPath === null;
  lastPath = path;
  if (reduced() || (first && seen)) plan = { run: false, hold: 0, peel: 0, delay: 0.04 };
  else if (first) plan = { run: true, hold: 0.1, peel: 0.55, delay: 0.3 };
  else plan = { run: true, hold: 0.22, peel: 0.8, delay: 0.62 };
  return plan;
}
export const flapDelay = () => plan.delay;
