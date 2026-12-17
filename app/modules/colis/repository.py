from sqlalchemy import Select, Sequence, exists, func, or_, select
from sqlalchemy.orm import Session

from app.core.pagination import PageParams, paginate

from app.modules.colis.enums import StatutColis
from app.modules.colis.filters import ColisEtat, ColisFilters, ColisSort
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

    def get_by_numero(self, numero_suivi: str) -> Colis | None:
        return self.db.scalar(select(Colis).where(Colis.numero_suivi == numero_suivi))

    def get_for_update(self, colis_id: int) -> Colis | None:
        # locks the row until commit, so two changes cannot run at the same time
        return self.db.get(Colis, colis_id, with_for_update=True)

    def search(
        self, filters: ColisFilters, sort: ColisSort, params: PageParams
    ) -> tuple[list[Colis], int]:
        column = getattr(Colis, sort.value.lstrip("-"))
        if sort.value.startswith("-"):
            column = column.desc()
        # the id breaks ties, so a row never appears on two pages
        query = self._filtered(filters).order_by(column, Colis.id)
        return paginate(self.db, query, params)

    def _filtered(self, filters: ColisFilters) -> Select:
        query = select(Colis)
        if filters.statut:
            query = query.where(Colis.statut == filters.statut)
        if filters.id_zone is not None:
            query = query.where(Colis.id_zone == filters.id_zone)
        if filters.ville:
            city = func.lower(Colis.ville_destination)
            query = query.where(city == filters.ville.lower())
        if filters.priorite:
            query = query.where(Colis.priorite == filters.priorite)
        if filters.id_livreur is not None:
            query = query.where(Colis.id_livreur == filters.id_livreur)
        if filters.id_client is not None:
            query = query.where(Colis.id_client_expediteur == filters.id_client)
        if filters.etat == ColisEtat.LIVRE:
            query = query.where(Colis.statut == StatutColis.LIVRE)
        if filters.etat == ColisEtat.EN_COURS:
            query = query.where(Colis.statut != StatutColis.LIVRE)
        if filters.q:
            columns = (Colis.numero_suivi, Colis.description, Colis.ville_destination)
            # autoescape: "%" and "_" typed by the user are searched as plain text
            query = query.where(
                or_(*(c.icontains(filters.q, autoescape=True) for c in columns))
            )
        return query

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
