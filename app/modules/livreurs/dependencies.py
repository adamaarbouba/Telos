from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.ports import ColisUsageChecker
from app.modules.colis.usage_checker import get_colis_usage_checker
from app.modules.livreurs.repository import LivreurRepository
from app.modules.livreurs.service import LivreurService
from app.modules.livreurs.service_impl import LivreurServiceImpl
from app.modules.zones.dependencies import get_zone_service
from app.modules.zones.service import ZoneService


def get_livreur_repository(db: Session = Depends(get_db)) -> LivreurRepository:
    return LivreurRepository(db)


def get_livreur_service(
    repository: LivreurRepository = Depends(get_livreur_repository),
    zone_service: ZoneService = Depends(get_zone_service),
    colis_checker: ColisUsageChecker = Depends(get_colis_usage_checker),
) -> LivreurService:
    return LivreurServiceImpl(repository, zone_service, colis_checker)
