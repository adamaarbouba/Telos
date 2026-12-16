from sqlalchemy import exists, select
from sqlalchemy.orm import Session

from app.core.pagination import PageParams, paginate
from app.modules.livreurs.models import Livreur


class LivreurRepository:
    """Database access only. No business rules and no commit here."""

    def __init__(self, db: Session):
        self.db = db

    def get(self, livreur_id: int) -> Livreur | None:
        return self.db.get(Livreur, livreur_id)

    def list(self, params: PageParams) -> tuple[list[Livreur], int]:
        return paginate(self.db, select(Livreur).order_by(Livreur.id), params)

    def exists_for_zone(self, zone_id: int) -> bool:
        return self.db.scalar(select(exists().where(Livreur.id_zone == zone_id)))

    def add(self, livreur: Livreur) -> None:
        self.db.add(livreur)
        self.db.flush()

    def delete(self, livreur: Livreur) -> None:
        self.db.delete(livreur)
        self.db.flush()

    def commit(self) -> None:
        self.db.commit()
