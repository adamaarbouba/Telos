from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordRequestForm

from app.modules.auth.dependencies import get_auth_service, get_utilisateur_connecte
from app.modules.auth.service import AuthService
from app.modules.utilisateurs import mapper
from app.modules.utilisateurs.models import Utilisateur
from app.modules.utilisateurs.schemas import TokenResponse, UtilisateurResponse

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
def login(
    form: Annotated[OAuth2PasswordRequestForm, Depends()],
    service: AuthService = Depends(get_auth_service),
):
    """Log in with the OAuth2 form: the email goes in the `username` field."""
    return service.login(form.username, form.password)


@router.get("/me", response_model=UtilisateurResponse)
def me(utilisateur: Utilisateur = Depends(get_utilisateur_connecte)):
    """The connected account, with the id of its livreur or client record."""
    return mapper.to_response(utilisateur)
