import { Link } from "react-router-dom";
import TrackForm from "../components/public/TrackForm";
import { Arrow } from "../components/Icon";
import { SplitTitle, Reveal } from "../components/motion";
import { useI18n } from "../i18n";

const STEPS = ["CREE", "COLLECTE", "EN_STOCK", "EN_TRANSIT", "LIVRE"];
const ROLES = ["client", "courier", "manager"];

export default function Home() {
  const { t } = useI18n();
  return (
    <>
      {/* 1. Hero: full-width photo, headline over it, tracking box on top */}
      <section className="hero" aria-labelledby="hero-title">
        <img className="hero-photo" src="/hero-van.webp" alt="" width="1672" height="941" fetchPriority="high" />
        <div className="hero-shade" aria-hidden="true" />
        <div className="shell hero-body">
          <p className="hero-kicker">{t("home.kicker")}</p>
          <div id="hero-title">
            <SplitTitle text={`${t("home.titleBefore")}`} script={`${t("home.titleAccent")}${t("home.titleAfter")}`} />
          </div>
          <TrackForm id="track-hero" hint={false} />
        </div>
      </section>

      {/* 2. Five statuses, one path */}
      <section className="bleed paper-band" aria-labelledby="how-title">
        <div className="shell">
          <Reveal>
            <p className="band-kicker">{t("home.howKicker")}</p>
            <h2 id="how-title" className="band-title">{t("home.howTitle")}</h2>
          </Reveal>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s}>
                <Reveal delay={i * 0.06}>
                  <span className="step-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="step-name">{t(`statuses.${s}`)}</h3>
                  <p className="step-text">{t(`meanings.${s}`)}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Three roles */}
      <section className="bleed dark-band" aria-labelledby="who-title">
        <div className="shell">
          <Reveal>
            <p className="band-kicker">{t("home.whoKicker")}</p>
            <h2 id="who-title" className="band-title">{t("home.whoTitle")}</h2>
          </Reveal>
          <ul className="roles">
            {ROLES.map((r, i) => (
              <li key={r}>
                <Reveal className="role-card" delay={i * 0.08}>
                  <h3 className="role-name">{t(`home.${r}Name`)}</h3>
                  <p className="role-text">{t(`home.${r}Text`)}</p>
                  <Link to="/login" className="role-cta">{t(`home.${r}Cta`)} <Arrow dir="e" /></Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
