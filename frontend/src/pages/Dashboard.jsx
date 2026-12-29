import { useAuth } from "../auth";
import { useI18n } from "../i18n";
import ClientView from "./ClientView";
import LivreurView from "./LivreurView";
import ManagerView from "./ManagerView";

const ROLES = {
  GESTIONNAIRE: { key: "manager", View: ManagerView },
  LIVREUR: { key: "courier", View: LivreurView },
  CLIENT: { key: "client", View: ClientView },
};

/** A near-black console band with the role, the title and one line, then the working area on paper. */
export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { key, View } = ROLES[user.role];
  return (
    <>
      <section className="dash-band" aria-labelledby="dash-title">
        <div className="shell">
          <div className="dhead-meta"><span className="role">{t(`roles.${user.role}`)}</span><span>{user.email}</span></div>
          <h1 id="dash-title">{t(`dashboard.${key}Title`)}</h1>
          <p>{t(`dashboard.${key}Text`)}</p>
        </div>
      </section>
      <div className="dash-body">
        <div className="shell"><View user={user} /></div>
      </div>
    </>
  );
}
