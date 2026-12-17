from sqlalchemy import exists, or_, select
from sqlalchemy.orm import Session

from app.core.pagination import PageParams, paginate
from app.modules.livreurs.models import Livreur


class LivreurRepository:
    """Database access only. No business rules and no commit here."""

    def __init__(self, db: Session):
        self.db = db

    def get(self, livreur_id: int) -> Livreur | None:
        return self.db.get(Livreur, livreur_id)

    def list(
        self, params: PageParams, q: str | None = None
    ) -> tuple[list[Livreur], int]:
        query = select(Livreur).order_by(Livreur.id)
        if q:
            columns = (Livreur.nom, Livreur.prenom, Livreur.telephone)
            query = query.where(or_(*(c.icontains(q, autoescape=True) for c in columns)))
        return paginate(self.db, query, params)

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
