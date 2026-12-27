import { useEffect, useLayoutEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useAuth } from "../auth";
import { reduced } from "./motion";
import ChatWidget from "./ChatWidget";
import Arrow from "./Arrow";
import { Barcode } from "./paper";
import BrandMark from "./public/BrandMark";
import BoxFlap from "./public/BoxFlap";
import HazardTape from "./public/HazardTape";
import Drifters from "./public/Drifters";


export default function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const header = useRef(null);

  // smooth scrolling, driven by the GSAP clock
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis();
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);

  // the header hides when scrolling down and comes back when scrolling up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const now = window.scrollY;
      const hide = now > 120 && now > last;
      gsap.to(header.current, { yPercent: hide ? -100 : 0, duration: 0.4, ease: "power2.out", overwrite: true });
      last = now;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => window.scrollTo(0, 0), [pathname]);

  // app pages (not mine) rise a little under the peeling flap; the public pages choreograph themselves
  const main = useRef(null);
  useLayoutEffect(() => {
    if (reduced() || !pathname.startsWith("/app")) return;
    const g = gsap.fromTo(main.current, { y: 36 }, { y: 0, duration: 0.9, delay: 0.3, ease: "power3.out", clearProps: "transform" });
    return () => g.kill();
  }, [pathname]);

  const publicSide = pathname === "/" || pathname.startsWith("/suivi");

  return (
    <>
      <BoxFlap pathname={pathname} />
      {publicSide || pathname === "/login" ? <Drifters key={pathname} /> : null}
      <div className="site-header" ref={header}>
        <div className="shell">
          <Link to="/" className="brand" aria-label="Telos, home"><BrandMark /><span>Telos</span></Link>
          <nav className="nav mono">
            <NavLink to="/">Track</NavLink>
            {user ? (
              <>
                <NavLink to="/app">Dashboard</NavLink>
                <a href="/" onClick={(e) => { e.preventDefault(); logout(); }}>Sign out</a>
              </>
            ) : (
              <NavLink to="/login">Sign in</NavLink>
            )}
          </nav>
        </div>
      </div>
      <main className="page shell" key={pathname} ref={main}>
        <Outlet />
      </main>
      {publicSide && <HazardTape />}
      <footer className="site-footer">
        <div className="shell">
          <div className="foot-strip" aria-hidden="true"><Barcode value="TELOS-2026-DELIVERIES" label={false} /></div>
          <div className="foot-row mono">
            <span>© 2026 Telos, delivery office</span>
            <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Back to top <Arrow dir="n" /></a>
          </div>
        </div>
      </footer>
      <ChatWidget />
    </>
  );
}
