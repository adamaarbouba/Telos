from datetime import datetime

from pydantic import BaseModel

from app.modules.utilisateurs.enums import RoleUtilisateur


class TokenResponse(BaseModel):
    """What POST /auth/login sends back."""

    access_token: str
    token_type: str = "bearer"


class UtilisateurResponse(BaseModel):
    """An account as the API shows it: never the password or the hash."""

    id: int
    email: str
    role: RoleUtilisateur
    date_creation: datetime
    id_livreur: int | None
    id_client_expediteur: int | None
