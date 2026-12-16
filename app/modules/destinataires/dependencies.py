from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.ports import ColisUsageChecker
from app.modules.colis.usage_checker import get_colis_usage_checker
from app.modules.destinataires.repository import DestinataireRepository
from app.modules.destinataires.service import DestinataireService
from app.modules.destinataires.service_impl import DestinataireServiceImpl


def get_destinataire_repository(db: Session = Depends(get_db)) -> DestinataireRepository:
    return DestinataireRepository(db)


def get_destinataire_service(
    repository: DestinataireRepository = Depends(get_destinataire_repository),
    colis_checker: ColisUsageChecker = Depends(get_colis_usage_checker),
) -> DestinataireService:
    return DestinataireServiceImpl(repository, colis_checker)
