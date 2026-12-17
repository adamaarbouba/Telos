from sqlalchemy import select
from sqlalchemy.orm import Session

from app.modules.historique.models import HistoriqueLivraison


class HistoriqueRepository:
    """Database access only. It adds lines and never commits."""

    def __init__(self, db: Session):
        self.db = db

    def add(self, entry: HistoriqueLivraison) -> None:
        self.db.add(entry)
        self.db.flush()

    def list_for_colis(self, id_colis: int) -> list[HistoriqueLivraison]:
        query = (
            select(HistoriqueLivraison)
            .where(HistoriqueLivraison.id_colis == id_colis)
            .order_by(HistoriqueLivraison.date_changement, HistoriqueLivraison.id)
        )
        return list(self.db.scalars(query))
