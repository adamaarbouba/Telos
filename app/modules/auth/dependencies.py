import jwt
from fastapi import Depends, Path
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.exceptions import ForbiddenException, UnauthorizedException
from app.core.security import decode_access_token
from app.modules.auth.service import AuthService
from app.modules.auth.service_impl import AuthServiceImpl
from app.modules.utilisateurs.enums import RoleUtilisateur
from app.modules.utilisateurs.models import Utilisateur
from app.modules.utilisateurs.repository import UtilisateurRepository

# auto_error=False: our own code refuses, in our own error format
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)


def get_utilisateur_repository(db: Session = Depends(get_db)) -> UtilisateurRepository:
    return UtilisateurRepository(db)


def get_auth_service(
    repository: UtilisateurRepository = Depends(get_utilisateur_repository),
) -> AuthService:
    return AuthServiceImpl(repository)


def get_utilisateur_connecte(
    token: str | None = Depends(oauth2_scheme),
    repository: UtilisateurRepository = Depends(get_utilisateur_repository),
) -> Utilisateur:
    """The account behind the token, read from the database on every request."""
    if token is None:
        raise UnauthorizedException("Authentification requise")
    try:
        utilisateur_id = int(decode_access_token(token)["sub"])
    except (jwt.PyJWTError, ValueError):
        raise UnauthorizedException("Jeton invalide ou expiré")
    utilisateur = repository.get_by_id(utilisateur_id)
    if utilisateur is None:
        raise UnauthorizedException("Le compte n'existe plus")
    return utilisateur


def get_gestionnaire(
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> Utilisateur:
    """Only a gestionnaire may pass: 401 without a valid token, 403 for another role."""
    if utilisateur.role != RoleUtilisateur.GESTIONNAIRE:
        raise ForbiddenException("Accès réservé au gestionnaire")
    return utilisateur


def get_livreur_proprietaire(
    livreur_id: int = Path(),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> Utilisateur:
    """A livreur account may only use the URLs of its own livreur record."""
    if utilisateur.role != RoleUtilisateur.LIVREUR:
        raise ForbiddenException("Accès réservé au livreur")
    if utilisateur.id_livreur != livreur_id:
        raise ForbiddenException("Vous n'avez accès qu'à votre propre fiche")
    return utilisateur


def get_client_proprietaire(
    client_id: int = Path(),
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> Utilisateur:
    """A client account may only use the URLs of its own client record."""
    if utilisateur.role != RoleUtilisateur.CLIENT:
        raise ForbiddenException("Accès réservé au client")
    if utilisateur.id_client_expediteur != client_id:
        raise ForbiddenException("Vous n'avez accès qu'à votre propre fiche")
    return utilisateur


def get_gestionnaire_ou_client(
    utilisateur: Utilisateur = Depends(get_utilisateur_connecte),
) -> Utilisateur:
    """For the few routes a client may also use (read zones, create destinataires)."""
    if utilisateur.role not in (RoleUtilisateur.GESTIONNAIRE, RoleUtilisateur.CLIENT):
        raise ForbiddenException("Accès réservé au gestionnaire ou au client")
    return utilisateur


# ready-made lists for `dependencies=` on a router or a route
GESTIONNAIRE = [Depends(get_gestionnaire)]
GESTIONNAIRE_OU_CLIENT = [Depends(get_gestionnaire_ou_client)]
