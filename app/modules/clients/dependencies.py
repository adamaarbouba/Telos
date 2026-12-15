from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.modules.clients.repository import ClientRepository
from app.modules.clients.service import ClientService
from app.modules.clients.service_impl import ClientServiceImpl


def get_client_repository(db: Session = Depends(get_db)) -> ClientRepository:
    return ClientRepository(db)


def get_client_service(
    repository: ClientRepository = Depends(get_client_repository),
) -> ClientService:
    return ClientServiceImpl(repository)
