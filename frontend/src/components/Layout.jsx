import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useAuth } from "../auth";
import { reduced } from "./motion";
import ChatWidget from "./ChatWidget";
import Arrow from "./Arrow";
import BrandMark from "./public/BrandMark";
import ThemeToggle from "./ThemeToggle";

export default function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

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

  useEffect(() => window.scrollTo(0, 0), [pathname]);

  const toTop = (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" }); };
  const signOut = (e) => { e.preventDefault(); logout(); };

  return (
    <>
      <header className="site-header">
        <div className="shell">
          <Link to="/" className="brand" aria-label="Telos, home"><BrandMark /><span>Telos</span></Link>
          <nav className="nav" aria-label="Main">
            <NavLink to="/">Track</NavLink>
            {user ? (
              <>
                <NavLink to="/app">Dashboard</NavLink>
                <a href="/" onClick={signOut}>Sign out</a>
              </>
            ) : (
              <NavLink to="/login" className="nav-cta">Sign in</NavLink>
            )}
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main className="page shell" key={pathname}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="shell">
          <div className="foot-brand"><Link to="/" className="brand" aria-label="Telos, home"><BrandMark /><span>Telos</span></Link><span className="muted">Parcel delivery management</span></div>
          <nav className="foot-links" aria-label="Footer">
            <Link to="/">Track a parcel</Link>
            {user ? <Link to="/app">Dashboard</Link> : <Link to="/login">Sign in</Link>}
            <a href="#top" onClick={toTop}>Back to top <Arrow dir="n" /></a>
          </nav>
          <p className="foot-copy">© 2026 Telos. All rights reserved.</p>
        </div>
      </footer>
      <ChatWidget />
    </>
  );
}
