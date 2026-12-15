from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.pagination import PageParams, paginate
from app.modules.destinataires.models import Destinataire


class DestinataireRepository:
    """Database access only. No business rules and no commit here."""

    def __init__(self, db: Session):
        self.db = db

    def get(self, destinataire_id: int) -> Destinataire | None:
        return self.db.get(Destinataire, destinataire_id)

    def list(self, params: PageParams) -> tuple[list[Destinataire], int]:
        return paginate(self.db, select(Destinataire).order_by(Destinataire.id), params)

    def add(self, destinataire: Destinataire) -> None:
        self.db.add(destinataire)
        self.db.flush()

    def delete(self, destinataire: Destinataire) -> None:
        self.db.delete(destinataire)
        self.db.flush()

    def commit(self) -> None:
        self.db.commit()
