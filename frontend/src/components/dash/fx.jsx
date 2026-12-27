import { useCallback, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reduced } from "../motion";

gsap.registerPlugin(ScrollTrigger);

/* ---- choreography clock: Dashboard marks the moment the page mounts, children time themselves from it ---- */
const clock = { t0: 0 };
export const markMount = () => { clock.t0 = performance.now(); };
export const sinceMount = () => (performance.now() - clock.t0) / 1000;
/** Is this still the page's first moment? Then things wait for their turn in the entry choreography. */
export const entryDelay = (at) => { const s = sinceMount(); return s < 2.6 ? { entry: true, delay: Math.max(0, at - s) } : { entry: false, delay: 0 }; };

const done = (tl) => new Promise((r) => tl.eventCallback("onComplete", r));
const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---- parcel strips: dealt onto the desk, one by one ---- */
export function dealStrips(root, { entry, delay = 0 }) {
  const els = [...root.children].filter((e) => e.classList.contains("slip-wrap")).slice(0, 10);
  if (!els.length) return;
  const tl = gsap.timeline({ delay, onComplete: () => gsap.set(els, { clearProps: "transform,opacity" }) });
  const stagger = entry ? 0.06 : 0.03;
  tl.fromTo(els, { x: entry ? 120 : 56, opacity: 0, transformOrigin: "0% 100%" }, { x: 0, opacity: 1, duration: entry ? 0.55 : 0.32, ease: "power3.out", stagger }, 0);
  tl.fromTo(els, { rotation: entry ? 2.6 : 1.5 }, { rotation: 0, duration: entry ? 0.85 : 0.55, ease: "back.out(4)", stagger }, 0);
}

/* ---- pointer aware lift and tilt for a strip (transform only, springs back) ---- */
export function useTilt() {
  const onPointerMove = useCallback((e) => {
    if (e.pointerType !== "mouse" || reduced()) return;
    const el = e.target.closest?.(".slip");
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(el, { rotationY: px * 3, rotationX: -py * 3, y: -3, transformPerspective: 900, duration: 0.4, ease: "power2.out", overwrite: "auto" });
  }, []);
  const onPointerOut = useCallback((e) => {
    const el = e.target.closest?.(".slip");
    if (!el || el.contains(e.relatedTarget) || reduced()) return;
    gsap.to(el, { rotationX: 0, rotationY: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.55)", overwrite: "auto" });
  }, []);
  return { onPointerMove, onPointerOut };
}

/* ---- state change choreography ---- */
export async function peel(wrap) {
  if (reduced() || !wrap) return;
  const old = wrap.querySelector(".slip-status");
  const tl = gsap.timeline();
  if (old) tl.to(old, { y: -10, scale: 1.25, rotation: "+=9", opacity: 0, duration: 0.26, ease: "power2.in" }, 0);
  tl.to(wrap, { keyframes: { x: [-4, 4, -3, 2, 0] }, duration: 0.22, ease: "none", clearProps: "transform" }, 0.2);
  await done(tl);
}

export function flecks(host, anchor, tone = "red", n = 9) {
  if (reduced() || !host || !anchor) return;
  const h = host.getBoundingClientRect(), a = anchor.getBoundingClientRect();
  const layer = document.createElement("span");
  layer.className = "flecks";
  host.appendChild(layer);
  const cx = a.left + a.width / 2 - h.left, cy = a.top + a.height / 2 - h.top;
  const dots = [];
  for (let i = 0; i < n; i++) {
    const d = document.createElement("i");
    d.className = `fleck ${tone}`;
    const s = 3 + Math.random() * 4;
    d.style.cssText = `left:${cx}px;top:${cy}px;width:${s}px;height:${s}px`;
    layer.appendChild(d);
    dots.push(d);
  }
  dots.forEach((d, i) => {
    const ang = (i / n) * Math.PI * 2 + Math.random() * 0.6;
    const dist = 42 + Math.random() * 56;
    gsap.fromTo(d, { x: 0, y: 0, scale: 1, opacity: 0.95 }, { x: Math.cos(ang) * dist * 1.3, y: Math.sin(ang) * dist * 0.8, scale: 0.3, opacity: 0, duration: 0.5 + Math.random() * 0.35, ease: "power3.out" });
  });
  setTimeout(() => layer.remove(), 1000);
}

export function sweep(host) {
  if (reduced() || !host) return;
  const box = document.createElement("span");
  box.className = "sweep";
  const bar = document.createElement("i");
  box.appendChild(bar);
  host.appendChild(box);
  gsap.fromTo(bar, { xPercent: -130 }, { xPercent: 330, duration: 0.8, ease: "power2.inOut", onComplete: () => box.remove() });
}

export async function collapse(wrap) {
  if (reduced() || !wrap) return;
  const gap = parseFloat(getComputedStyle(wrap.parentElement).rowGap) || 0;
  const tl = gsap.timeline();
  tl.to(wrap, { y: 28, opacity: 0, duration: 0.4, ease: "power2.in" });
  tl.to(wrap, { height: 0, marginTop: -gap, duration: 0.34, ease: "power2.inOut" });
  await done(tl);
}

export async function arrive(wrap) {
  if (!wrap) return;
  gsap.set(wrap, { clearProps: "all" });
  if (reduced()) return;
  gsap.fromTo(wrap, { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", clearProps: "transform,opacity" });
}

export function newStamp(wrap) {
  const s = wrap?.querySelector(".slip-status");
  if (!s) return;
  gsap.set(s, { clearProps: "all" });
  if (reduced()) return;
  gsap.fromTo(s, { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 0.88, duration: 0.2, ease: "power4.in", clearProps: "scale,opacity" });
}

export function fadeOut(el, d = 0.25) {
  if (!el) return Promise.resolve();
  if (reduced()) return Promise.resolve();
  return new Promise((r) => gsap.to(el, { opacity: 0, duration: d, onComplete: r }));
}

export function pulse(el) {
  if (!el || reduced()) return;
  gsap.fromTo(el, { scale: 1 }, { keyframes: { scale: [1.07, 0.98, 1] , rotation: [-1, 0.6, 0] }, duration: 0.45, ease: "power2.out", clearProps: "transform" });
}

export { sleepMs };

/* ---- one paper slip unfolding from its top edge, and folding away ---- */
export function Unfold({ children, className = "", innerRef, from = 0.02, ...rest }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced() || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(ref.current, { scaleY: from, opacity: 0, transformOrigin: "50% 0" }, { scaleY: 1, opacity: 1, duration: 0.4, ease: "power3.out", clearProps: "transform,opacity" });
    });
    return () => ctx.revert();
  }, [from]);
  return (
    <div className={className} ref={(n) => { ref.current = n; if (typeof innerRef === "function") innerRef(n); else if (innerRef) innerRef.current = n; }} {...rest}>
      {children}
    </div>
  );
}

export function foldAway(el) {
  if (!el || reduced()) return Promise.resolve();
  return new Promise((r) => gsap.to(el, { scaleY: 0.04, opacity: 0, transformOrigin: "50% 0", duration: 0.34, ease: "power2.in", onComplete: r }));
}

/* ---- ledger rows: drop in when added, tear off when deleted ---- */
export function useListMotion(ref, ids) {
  const prev = useRef(null);
  const sig = ids.join(",");
  useLayoutEffect(() => {
    const t = performance.now();
    const old = prev.current;
    prev.current = new Set(ids.map(String));
    const restore = () => { if (performance.now() - t < 6) prev.current = old; };
    const root = ref.current;
    if (!root || reduced() || !ids.length) return restore;
    const rows = [...root.querySelectorAll(":scope > [data-rid]")];
    const fresh = rows.filter((r) => !old || !old.has(r.dataset.rid));
    const ctx = gsap.context(() => {
      if (!old || !old.size || fresh.length === rows.length) {
        const { entry, delay } = entryDelay(1.0);
        gsap.from(rows.slice(0, 12), { opacity: 0, y: 14, duration: 0.42, ease: "power3.out", stagger: entry ? 0.05 : 0.03, delay, clearProps: "transform,opacity" });
      } else {
        fresh.forEach((row) => {
          gsap.set(row, { overflow: "hidden" });
          gsap.from(row, { height: 0, paddingTop: 0, paddingBottom: 0, opacity: 0, y: -24, duration: 0.55, ease: "power3.out", clearProps: "height,paddingTop,paddingBottom,opacity,transform,overflow" });
        });
      }
    });
    return () => { ctx.revert(); restore(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);
}

export function tearOff(row) {
  if (!row || reduced()) return Promise.resolve();
  const tl = gsap.timeline();
  tl.to(row, { x: "112%", rotation: 1.6, opacity: 0, duration: 0.4, ease: "power2.in" });
  tl.set(row, { overflow: "hidden" });
  tl.to(row, { height: 0, paddingTop: 0, paddingBottom: 0, borderBottomWidth: 0, duration: 0.3, ease: "power2.inOut" });
  return done(tl);
}

/* ---- chat transcript: slips type in one after another as they scroll into view ---- */
export function useBubbles(ref, sig) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reduced()) return;
    const ctx = gsap.context(() => {
      const q = root.querySelectorAll(".bubble-q");
      const a = root.querySelectorAll(".bubble-a");
      gsap.set(q, { opacity: 0, y: 18 });
      gsap.set(a, { opacity: 0, x: -46, rotation: -1.6, transformOrigin: "0% 100%" });
      ScrollTrigger.batch([...root.querySelectorAll(".bubble-q, .bubble-a")], {
        scroller: root, start: "top 96%", once: true, interval: 0.12,
        onEnter: (b) => gsap.to(b, { opacity: 1, x: 0, y: 0, rotation: 0, duration: 0.6, ease: "back.out(1.5)", stagger: 0.16, overwrite: true, clearProps: "transform,opacity" }),
      });
    }, root);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
}
