from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.ports import ColisUsageChecker, LivreurUsageChecker
from app.modules.colis.usage_checker import get_colis_usage_checker
from app.modules.livreurs.usage_checker import get_livreur_usage_checker
from app.modules.zones.repository import ZoneRepository
from app.modules.zones.service import ZoneService
from app.modules.zones.service_impl import ZoneServiceImpl


def get_zone_repository(db: Session = Depends(get_db)) -> ZoneRepository:
    return ZoneRepository(db)


def get_zone_service(
    repository: ZoneRepository = Depends(get_zone_repository),
    livreur_checker: LivreurUsageChecker = Depends(get_livreur_usage_checker),
    colis_checker: ColisUsageChecker = Depends(get_colis_usage_checker),
) -> ZoneService:
    return ZoneServiceImpl(repository, livreur_checker, colis_checker)
