import gsap from "gsap";

/** An ink stamp slams onto paper. `host` (optional) gets a small shake on impact. */
export function slam(el, { rot = -6, host, flecks, tone } = {}) {
  const tl = gsap.timeline();
  tl.fromTo(el, { scale: 2.6, opacity: 0, rotate: rot + 9 }, { scale: 1, opacity: 0.9, rotate: rot, duration: 0.22, ease: "power4.in" });
  if (host) {
    tl.to(host, { x: -5, y: 3, duration: 0.05, ease: "power1.out" }, ">")
      .to(host, { x: 4, y: -1, duration: 0.06 })
      .to(host, { x: -2, y: 1, duration: 0.06 })
      .to(host, { x: 0, y: 0, duration: 0.1, ease: "power2.out" });
  }
  if (flecks && flecks.length) {
    flecks.forEach((f, i) => {
      const a = (i / flecks.length) * Math.PI * 2 + Math.random() * 0.6;
      const d = 34 + Math.random() * 56;
      tl.fromTo(f, { x: 0, y: 0, scale: 1, opacity: 0.95 }, { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.8, scale: 0.35, opacity: 0, duration: 0.5 + Math.random() * 0.25, ease: "power3.out" }, 0.2);
    });
  }
  return tl;
}
