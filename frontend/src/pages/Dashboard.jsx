import { useState } from "react";
import { markMount } from "../components/dash/fx";
import { useAuth } from "../auth";
import { PageHead } from "../components/ui";
import ClientView from "./ClientView";
import LivreurView from "./LivreurView";
import ManagerView from "./ManagerView";

const ROLES = {
  GESTIONNAIRE: { title: "Dispatch", script: "desk.", text: "Parcels, couriers, clients, zones and accounts.", View: ManagerView },
  LIVREUR: { title: "My", script: "deliveries.", text: "Your parcels, highest priority first. Move each one to its next step.", View: LivreurView },
  CLIENT: { title: "My", script: "parcels.", text: "Send a new parcel and follow the ones in progress.", View: ClientView },
};

export default function Dashboard() {
  const { user } = useAuth();
  useState(markMount);
  const { title, script, text, View } = ROLES[user.role];
  return (
    <>
      <PageHead meta={<><span className="accent">{user.role}</span><span className="muted">{user.email}</span></>} title={title} script={script}>
        {text}
      </PageHead>
      <View user={user} />
    </>
  );
}
