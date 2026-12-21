from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.modules.auth.service import AuthService
from app.modules.auth.service_impl import AuthServiceImpl
from app.modules.utilisateurs.repository import UtilisateurRepository


def get_utilisateur_repository(db: Session = Depends(get_db)) -> UtilisateurRepository:
    return UtilisateurRepository(db)


def get_auth_service(
    repository: UtilisateurRepository = Depends(get_utilisateur_repository),
) -> AuthService:
    return AuthServiceImpl(repository)
