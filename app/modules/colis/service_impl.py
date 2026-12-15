from datetime import datetime

from app.modules.clients.service import ClientService
from app.modules.colis import mapper
from app.modules.colis.enums import StatutColis
from app.modules.colis.models import Colis
from app.modules.colis.repository import ColisRepository
from app.modules.colis.schemas import ColisCreateRequest
from app.modules.colis.service import ColisService
from app.modules.destinataires.service import DestinataireService
from app.modules.historique.service import HistoriqueService
from app.modules.zones.service import ZoneService


class ColisServiceImpl(ColisService):
    """The business rules for colis."""

    def __init__(
        self,
        repository: ColisRepository,
        client_service: ClientService,
        destinataire_service: DestinataireService,
        zone_service: ZoneService,
        historique_service: HistoriqueService,
    ):
        self.repository = repository
        self.client_service = client_service
        self.destinataire_service = destinataire_service
        self.zone_service = zone_service
        self.historique_service = historique_service

    def create(self, client_id: int, data: ColisCreateRequest) -> Colis:
        # client, destinataire and zone must exist (404 otherwise)
        self.client_service.get(client_id)
        self.destinataire_service.get(data.id_destinataire)
        self.zone_service.get(data.id_zone)

        colis = mapper.to_model(data, client_id, self._new_numero_suivi())
        self.repository.add(colis)
        self.historique_service.record(colis.id, StatutColis.CREE, "Colis created")
        self.repository.commit()  # colis and history line are saved together
        return colis

    def _new_numero_suivi(self) -> str:
        return f"SL-{datetime.now().year}-{self.repository.next_numero():06d}"
