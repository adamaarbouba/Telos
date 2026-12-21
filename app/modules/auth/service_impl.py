from app.core.security import create_access_token, verify_password
from app.modules.auth.exceptions import InvalidCredentialsException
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
            raise InvalidCredentialsException()
        token = create_access_token(utilisateur.id, utilisateur.role)
        return TokenResponse(access_token=token)
