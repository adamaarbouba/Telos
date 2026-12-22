from app.core.security import create_access_token, verify_password
from app.core.exceptions import UnauthorizedException
from app.modules.auth.service import AuthService
from app.modules.utilisateurs.repository import UtilisateurRepository
from app.modules.utilisateurs.schemas import TokenResponse


class AuthServiceImpl(AuthService):
    """The login rule: right email and right password give a token."""

    def __init__(self, repository: UtilisateurRepository):
        self.repository = repository

    def login(self, email: str, password: str) -> TokenResponse:
        utilisateur = self.repository.get_by_email(email)
        if utilisateur is None or not verify_password(
            password, utilisateur.mot_de_passe_hash
        ):
            # same message for both cases: nobody learns which emails exist
            raise UnauthorizedException("Email ou mot de passe incorrect")
        token = create_access_token(utilisateur.id, utilisateur.role)
        return TokenResponse(access_token=token)
