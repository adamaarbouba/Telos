from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.storage import FileStorage, get_file_storage
from app.modules.clients.dependencies import get_client_service
from app.modules.clients.service import ClientService
from app.modules.colis.repository import ColisRepository
from app.modules.colis.service import ColisService
from app.modules.colis.service_impl import ColisServiceImpl
from app.modules.destinataires.dependencies import get_destinataire_service
from app.modules.destinataires.service import DestinataireService
from app.modules.historique.dependencies import get_historique_service
from app.modules.historique.service import HistoriqueService
from app.modules.livreurs.dependencies import get_livreur_service
from app.modules.livreurs.service import LivreurService
from app.modules.zones.dependencies import get_zone_service
from app.modules.zones.service import ZoneService


def get_colis_repository(db: Session = Depends(get_db)) -> ColisRepository:
    return ColisRepository(db)


def get_colis_service(
    repository: ColisRepository = Depends(get_colis_repository),
    client_service: ClientService = Depends(get_client_service),
    destinataire_service: DestinataireService = Depends(get_destinataire_service),
    zone_service: ZoneService = Depends(get_zone_service),
    historique_service: HistoriqueService = Depends(get_historique_service),
    livreur_service: LivreurService = Depends(get_livreur_service),
    storage: FileStorage = Depends(get_file_storage),
) -> ColisService:
    return ColisServiceImpl(
        repository,
        client_service,
        destinataire_service,
        zone_service,
        historique_service,
        livreur_service,
        storage,
    )
