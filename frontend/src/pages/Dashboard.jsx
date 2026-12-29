import { useAuth } from "../auth";
import { PageHead } from "../components/ui";
import { useI18n } from "../i18n";
import ClientView from "./ClientView";
import LivreurView from "./LivreurView";
import ManagerView from "./ManagerView";

const ROLES = {
  GESTIONNAIRE: { key: "manager", View: ManagerView },
  LIVREUR: { key: "courier", View: LivreurView },
  CLIENT: { key: "client", View: ClientView },
};

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { key, View } = ROLES[user.role];
  return (
    <>
      <PageHead meta={<><span className="role">{t(`roles.${user.role}`)}</span><span>{user.email}</span></>} title={t(`dashboard.${key}Title`)}>{t(`dashboard.${key}Text`)}</PageHead>
      <View user={user} />
    </>
  );
}
