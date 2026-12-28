import { useAuth } from "../auth";
import { PageHead } from "../components/ui";
import ClientView from "./ClientView";
import LivreurView from "./LivreurView";
import ManagerView from "./ManagerView";

const ROLES = {
  GESTIONNAIRE: { label: "Manager", title: "Dispatch", text: "All parcels, couriers, clients, zones and accounts in one place.", View: ManagerView },
  LIVREUR: { label: "Courier", title: "My deliveries", text: "Your parcels, highest priority first. Move each one to its next status.", View: LivreurView },
  CLIENT: { label: "Client", title: "My parcels", text: "Send a new parcel and follow the ones in progress.", View: ClientView },
};

export default function Dashboard() {
  const { user } = useAuth();
  const { label, title, text, View } = ROLES[user.role];
  return (
    <>
      <PageHead meta={<><span className="role">{label}</span><span>{user.email}</span></>} title={title}>{text}</PageHead>
      <View user={user} />
    </>
  );
}
