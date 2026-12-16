from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.ports import ColisUsageChecker
from app.modules.colis.usage_checker import get_colis_usage_checker
from app.modules.clients.repository import ClientRepository
from app.modules.clients.service import ClientService
from app.modules.clients.service_impl import ClientServiceImpl


def get_client_repository(db: Session = Depends(get_db)) -> ClientRepository:
    return ClientRepository(db)


def get_client_service(
    repository: ClientRepository = Depends(get_client_repository),
    colis_checker: ColisUsageChecker = Depends(get_colis_usage_checker),
) -> ClientService:
    return ClientServiceImpl(repository, colis_checker)
