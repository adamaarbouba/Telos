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
import LanguageToggle from "./LanguageToggle";
import { useI18n } from "../i18n";

export default function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const { t } = useI18n();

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

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const toTop = (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" }); };
  const signOut = (e) => { e.preventDefault(); logout(); };

  return (
    <>
      <header className="site-header">
        <div className="shell">
          <Link to="/" className="brand" aria-label={t("nav.homeAria")}><BrandMark /><span>Telos</span></Link>
          <nav className="nav" aria-label={t("nav.main")}>
            <NavLink to="/">{t("nav.track")}</NavLink>
            {user ? (
              <>
                <NavLink to="/app">{t("nav.dashboard")}</NavLink>
                <a href="/" onClick={signOut}>{t("nav.signOut")}</a>
              </>
            ) : (
              <NavLink to="/login" className="nav-cta">{t("nav.signIn")}</NavLink>
            )}
            <LanguageToggle />
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main className="page shell" key={pathname}>
        <Outlet />
      </main>
      {pathname !== "/login" && (
      <footer className="site-footer">
        <div className="shell">
          <div className="foot-brand"><Link to="/" className="brand" aria-label={t("nav.homeAria")}><BrandMark /><span>Telos</span></Link><span className="muted">{t("common.tagline")}</span></div>
          <nav className="foot-links" aria-label={t("nav.footer")}>
            <Link to="/">{t("nav.trackParcel")}</Link>
            {user ? <Link to="/app">{t("nav.dashboard")}</Link> : <Link to="/login">{t("nav.signIn")}</Link>}
            <a href="#top" onClick={toTop}>{t("nav.backToTop")} <Arrow dir="n" /></a>
          </nav>
          <p className="foot-copy">{t("nav.copyright")}</p>
        </div>
      </footer>
      )}
      <ChatWidget />
    </>
  );
}
