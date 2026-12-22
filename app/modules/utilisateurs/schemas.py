from datetime import datetime

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    field_validator,
    model_validator,
)

from app.core.security import PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH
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


class UtilisateurRequest(BaseModel):
    """What the gestionnaire sends to create an account."""

    model_config = ConfigDict(str_strip_whitespace=True)

    email: EmailStr
    mot_de_passe: str = Field(min_length=PASSWORD_MIN_LENGTH)
    role: RoleUtilisateur
    id_livreur: int | None = None
    id_client_expediteur: int | None = None

    @field_validator("email")
    @classmethod
    def email_in_lowercase(cls, email: str) -> str:
        return email.lower()

    @field_validator("mot_de_passe")
    @classmethod
    def password_not_too_long(cls, password: str) -> str:
        if len(password.encode()) > PASSWORD_MAX_BYTES:
            raise ValueError(f"at most {PASSWORD_MAX_BYTES} bytes (bcrypt limit)")
        return password

    @model_validator(mode="after")
    def role_matches_record(self):
        """LIVREUR needs a livreur record, CLIENT a client record, GESTIONNAIRE none."""
        expected = {
            RoleUtilisateur.GESTIONNAIRE: (False, False),
            RoleUtilisateur.LIVREUR: (True, False),
            RoleUtilisateur.CLIENT: (False, True),
        }[self.role]
        given = (self.id_livreur is not None, self.id_client_expediteur is not None)
        if given != expected:
            raise ValueError(
                "a LIVREUR account needs id_livreur only, a CLIENT account needs "
                "id_client_expediteur only, a GESTIONNAIRE account needs neither"
            )
        return self
