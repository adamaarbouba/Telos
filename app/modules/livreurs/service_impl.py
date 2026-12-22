from app.core.pagination import PageParams
from app.core.ports import ColisUsageChecker
from app.modules.livreurs import mapper
from app.modules.livreurs.exceptions import (
    LivreurHasAccountException,
    LivreurInUseException,
    LivreurNotFoundException,
    LivreurZoneChangeForbiddenException,
)
from app.modules.livreurs.models import Livreur
from app.modules.livreurs.repository import LivreurRepository
from app.modules.livreurs.schemas import LivreurRequest
from app.modules.livreurs.service import LivreurService
from app.modules.zones.service import ZoneService


class LivreurServiceImpl(LivreurService):
    """The business rules for livreurs."""

    def __init__(
        self,
        repository: LivreurRepository,
        zone_service: ZoneService,
        colis_checker: ColisUsageChecker,
    ):
        self.repository = repository
        self.zone_service = zone_service
        self.colis_checker = colis_checker

    def create(self, data: LivreurRequest) -> Livreur:
        self.zone_service.get(data.id_zone)  # 404 if the zone does not exist
        livreur = mapper.to_model(data)
        self.repository.add(livreur)
        self.repository.commit()
        return livreur

    def get(self, livreur_id: int) -> Livreur:
        livreur = self.repository.get(livreur_id)
        if livreur is None:
            raise LivreurNotFoundException(livreur_id)
        return livreur

    def list(
        self, params: PageParams, q: str | None = None
    ) -> tuple[list[Livreur], int]:
        return self.repository.list(params, q)

    def update(self, livreur_id: int, data: LivreurRequest) -> Livreur:
        livreur = self.get(livreur_id)
        if data.id_zone != livreur.id_zone:
            self.zone_service.get(data.id_zone)  # 404 if the new zone does not exist
            if self.colis_checker.has_undelivered_for_livreur(livreur_id):
                raise LivreurZoneChangeForbiddenException(livreur_id)
        livreur.nom = data.nom
        livreur.prenom = data.prenom
        livreur.telephone = data.telephone
        livreur.vehicule = data.vehicule
        livreur.id_zone = data.id_zone
        self.repository.commit()
        return livreur

    def delete(self, livreur_id: int) -> None:
        livreur = self.get(livreur_id)
        if livreur.compte is not None:
            raise LivreurHasAccountException(livreur_id)
        if self.colis_checker.exists_for_livreur(livreur_id):
            raise LivreurInUseException(livreur_id)
        self.repository.delete(livreur)
        self.repository.commit()

    def has_undelivered_colis(self, livreur_id: int) -> bool:
        return self.colis_checker.has_undelivered_for_livreur(livreur_id)
