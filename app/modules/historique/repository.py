from sqlalchemy.orm import Session

from app.modules.historique.models import HistoriqueLivraison


class HistoriqueRepository:
    """Database access only. It adds lines and never commits."""

    def __init__(self, db: Session):
        self.db = db

    def add(self, entry: HistoriqueLivraison) -> None:
        self.db.add(entry)
        self.db.flush()
