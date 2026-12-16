from app.core.pagination import PageParams
from app.core.ports import ColisUsageChecker, LivreurUsageChecker
from app.modules.zones import mapper
from app.modules.zones.exceptions import (
    CodePostalAlreadyUsedException,
    ZoneInUseException,
    ZoneNotFoundException,
)
from app.modules.zones.models import Zone
from app.modules.zones.repository import ZoneRepository
from app.modules.zones.schemas import ZoneRequest
from app.modules.zones.service import ZoneService


class ZoneServiceImpl(ZoneService):
    """The business rules for zones."""

    def __init__(
        self,
        repository: ZoneRepository,
        livreur_checker: LivreurUsageChecker,
        colis_checker: ColisUsageChecker,
    ):
        self.repository = repository
        self.livreur_checker = livreur_checker
        self.colis_checker = colis_checker

    def create(self, data: ZoneRequest) -> Zone:
        self._check_code_postal_is_free(data.code_postal)
        zone = mapper.to_model(data)
        self.repository.add(zone)
        self.repository.commit()
        return zone

    def get(self, zone_id: int) -> Zone:
        zone = self.repository.get(zone_id)
        if zone is None:
            raise ZoneNotFoundException(zone_id)
        return zone

    def list(self, params: PageParams) -> tuple[list[Zone], int]:
        return self.repository.list(params)

    def update(self, zone_id: int, data: ZoneRequest) -> Zone:
        zone = self.get(zone_id)
        if data.code_postal != zone.code_postal:
            self._check_code_postal_is_free(data.code_postal)
        zone.nom = data.nom
        zone.code_postal = data.code_postal
        self.repository.commit()
        return zone

    def delete(self, zone_id: int) -> None:
        zone = self.get(zone_id)
        if self.livreur_checker.exists_for_zone(zone_id):
            raise ZoneInUseException(zone_id, "it has livreurs")
        if self.colis_checker.exists_for_zone(zone_id):
            raise ZoneInUseException(zone_id, "linked to a colis")
        self.repository.delete(zone)
        self.repository.commit()

    def _check_code_postal_is_free(self, code_postal: str) -> None:
        if self.repository.get_by_code_postal(code_postal):
            raise CodePostalAlreadyUsedException(code_postal)
