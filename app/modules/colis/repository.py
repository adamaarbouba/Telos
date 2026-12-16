from sqlalchemy import Sequence, exists, select
from sqlalchemy.orm import Session

from app.modules.colis.enums import StatutColis
from app.modules.colis.models import Colis

# Counter that lives in PostgreSQL: two parcels can never get the same number,
# even when created at the same moment.
numero_seq = Sequence("colis_numero_seq")


class ColisRepository:
    """Database access only. No business rules and no commit here."""

    def __init__(self, db: Session):
        self.db = db

    def next_numero(self) -> int:
        return self.db.scalar(numero_seq.next_value())

    def get(self, colis_id: int) -> Colis | None:
        return self.db.get(Colis, colis_id)

    def get_for_update(self, colis_id: int) -> Colis | None:
        # locks the row until commit, so two changes cannot run at the same time
        return self.db.get(Colis, colis_id, with_for_update=True)

    def _exists(self, condition) -> bool:
        return self.db.scalar(select(exists().where(condition)))

    def exists_for_zone(self, zone_id: int) -> bool:
        return self._exists(Colis.id_zone == zone_id)

    def exists_for_client(self, client_id: int) -> bool:
        return self._exists(Colis.id_client_expediteur == client_id)

    def exists_for_destinataire(self, destinataire_id: int) -> bool:
        return self._exists(Colis.id_destinataire == destinataire_id)

    def exists_for_livreur(self, livreur_id: int) -> bool:
        return self._exists(Colis.id_livreur == livreur_id)

    def has_undelivered_for_livreur(self, livreur_id: int) -> bool:
        return self._exists(
            (Colis.id_livreur == livreur_id) & (Colis.statut != StatutColis.LIVRE)
        )

    def add(self, colis: Colis) -> None:
        self.db.add(colis)
        self.db.flush()
        self.db.refresh(colis)  # load values chosen by the database (date_creation)

    def delete(self, colis: Colis) -> None:
        self.db.delete(colis)

    def commit(self) -> None:
        self.db.commit()
