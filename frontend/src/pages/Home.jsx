import { Link } from "react-router-dom";
import { Arrow } from "../components/Icon";
import { Stamp, statusTone } from "../components/paper";
import TrackForm from "../components/public/TrackForm";
import { DispatchPreview, TrackingPreview } from "../components/public/Preview";
import { ORDER, label, meaning } from "../components/public/data";
import { useI18n } from "../i18n";

const ROLES = ["client", "courier", "manager"];

export default function Home() {
  const { t } = useI18n();
  return (
    <>
      <section className="pub-hero" aria-labelledby="hero-title">
        <div className="pub-hero-copy">
          <p className="pub-kicker">{t("home.kicker")}</p>
          <h1 id="hero-title" className="pub-h1">{t("home.titleBefore")} <span className="accent">{t("home.titleAccent")}</span>{t("home.titleAfter")}</h1>
          <p className="pub-sub">{t("home.sub")}</p>
          <TrackForm id="track-hero" />
          <p className="pub-alt">{t("home.altQuestion")} <Link to="/login">{t("home.altLink")} <Arrow dir="e" /></Link></p>
        </div>
        <div className="pub-hero-preview">
          <TrackingPreview />
          <DispatchPreview />
        </div>
      </section>

      <section className="pub-sec" aria-labelledby="how-title">
        <p className="pub-kicker">{t("home.howKicker")}</p>
        <h2 id="how-title" className="pub-h2">{t("home.howTitle")}</h2>
        <ol className="pub-flow">
          {ORDER.map((s, i) => (
            <li key={s}>
              <span className="pub-flow-n">0{i + 1}</span>
              <Stamp small tone={statusTone(s)}>{label(s)}</Stamp>
              <p>{meaning(s)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="pub-sec" aria-labelledby="who-title">
        <p className="pub-kicker">{t("home.whoKicker")}</p>
        <h2 id="who-title" className="pub-h2">{t("home.whoTitle")}</h2>
        <div className="pub-roles">
          {ROLES.map((r) => (
            <article key={r} className="pub-role">
              <h3>{t(`home.${r}Name`)}</h3>
              <p>{t(`home.${r}Text`)}</p>
              <Link to="/login" className="pub-link">{t(`home.${r}Cta`)} <Arrow dir="e" /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="pub-band" aria-labelledby="band-title">
        <div>
          <h2 id="band-title" className="pub-h2">{t("home.bandTitle")}</h2>
          <p className="pub-sub">{t("home.bandBefore")} <Link to="/login" className="pub-inline">{t("home.bandLink")}</Link> {t("home.bandAfter")}</p>
        </div>
        <TrackForm id="track-band" />
      </section>
    </>
  );
}
