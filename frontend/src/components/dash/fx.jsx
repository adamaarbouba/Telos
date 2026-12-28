import gsap from "gsap";
import { reduced } from "../motion";

export const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));

const finish = (tl) => new Promise((r) => tl.eventCallback("onComplete", r));

/** A removed row fades and collapses to nothing. Resolves when it is gone. */
export async function collapse(el) {
  if (reduced() || !el) return;
  const tl = gsap.timeline();
  tl.to(el, { opacity: 0, duration: 0.2, ease: "power1.out" });
  tl.to(el, { height: 0, paddingTop: 0, paddingBottom: 0, borderBottomWidth: 0, overflow: "hidden", duration: 0.28, ease: "power2.inOut" });
  await finish(tl);
}

/** Undo collapse() and fade the row back in (used when the row lands in its new place). */
export function restore(el) {
  if (!el) return;
  gsap.set(el, { clearProps: "all" });
  if (reduced()) return;
  gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3, clearProps: "opacity" });
}

/** A brief highlight on an element after it changed (CSS does the work). */
export function flash(el) {
  if (!el || reduced()) return;
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
}
