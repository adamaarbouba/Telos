import { Link } from "react-router-dom";
import { Arrow } from "../components/Icon";
import { Stamp, statusTone } from "../components/paper";
import TrackForm from "../components/public/TrackForm";
import { DispatchPreview, TrackingPreview } from "../components/public/Preview";
import { MEANING, ORDER, label } from "../components/public/data";

const ROLES = [
  {
    name: "Clients",
    text: "Register parcels and follow each one from pickup to delivery. Anyone with a tracking number can check it, no account needed.",
    to: "/login", cta: "Sign in to register parcels",
  },
  {
    name: "Couriers",
    text: "See today's route sheet, move each parcel to its next status, and upload a signed proof when it is delivered.",
    to: "/login", cta: "Sign in to your route",
  },
  {
    name: "Managers",
    text: "Dispatch every parcel, assign couriers, manage clients, zones and accounts, and read what customers asked the chatbot.",
    to: "/login", cta: "Sign in to dispatch",
  },
];

export default function Home() {
  return (
    <>
      <section className="pub-hero" aria-labelledby="hero-title">
        <div className="pub-hero-copy">
          <p className="pub-kicker">Parcel delivery management</p>
          <h1 id="hero-title" className="pub-h1">Track every parcel, from pickup to <span className="accent">delivery</span>.</h1>
          <p className="pub-sub">Telos is a delivery platform. Clients track their parcels, couriers update the route, and managers dispatch the work.</p>
          <TrackForm id="track-hero" />
          <p className="pub-alt">Work with Telos? <Link to="/login">Sign in <Arrow dir="e" /></Link></p>
        </div>
        <div className="pub-hero-preview">
          <TrackingPreview />
          <DispatchPreview />
        </div>
      </section>

      <section className="pub-sec" aria-labelledby="how-title">
        <p className="pub-kicker">How it works</p>
        <h2 id="how-title" className="pub-h2">Five statuses, one clear path</h2>
        <ol className="pub-flow">
          {ORDER.map((s, i) => (
            <li key={s}>
              <span className="pub-flow-n">0{i + 1}</span>
              <Stamp small tone={statusTone(s)}>{label(s)}</Stamp>
              <p>{MEANING[s]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="pub-sec" aria-labelledby="who-title">
        <p className="pub-kicker">Who it is for</p>
        <h2 id="who-title" className="pub-h2">One platform, three roles</h2>
        <div className="pub-roles">
          {ROLES.map((r) => (
            <article key={r.name} className="pub-role">
              <h3>{r.name}</h3>
              <p>{r.text}</p>
              <Link to={r.to} className="pub-link">{r.cta} <Arrow dir="e" /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="pub-band" aria-labelledby="band-title">
        <div>
          <h2 id="band-title" className="pub-h2">Have a tracking number?</h2>
          <p className="pub-sub">Enter it to see where the parcel is right now. Or <Link to="/login" className="pub-inline">sign in</Link> to manage deliveries.</p>
        </div>
        <TrackForm id="track-band" />
      </section>
    </>
  );
}
