from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.pagination import PageParams, paginate
from app.modules.utilisateurs.enums import RoleUtilisateur
from app.modules.utilisateurs.models import Utilisateur


class UtilisateurRepository:
    """Database access only. No business rules and no commit here."""

    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, utilisateur_id: int) -> Utilisateur | None:
        return self.db.get(Utilisateur, utilisateur_id)

    def get_by_email(self, email: str) -> Utilisateur | None:
        # emails are stored in lowercase, so search in lowercase
        return self.db.scalar(
            select(Utilisateur).where(Utilisateur.email == email.strip().lower())
        )

    def get_by_livreur_id(self, livreur_id: int) -> Utilisateur | None:
        return self.db.scalar(
            select(Utilisateur).where(Utilisateur.id_livreur == livreur_id)
        )

    def get_by_client_id(self, client_id: int) -> Utilisateur | None:
        return self.db.scalar(
            select(Utilisateur).where(Utilisateur.id_client_expediteur == client_id)
        )

    def list(
        self, params: PageParams, role: RoleUtilisateur | None = None
    ) -> tuple[list[Utilisateur], int]:
        query = select(Utilisateur).order_by(Utilisateur.id)
        if role is not None:
            query = query.where(Utilisateur.role == role)
        return paginate(self.db, query, params)

    def add(self, utilisateur: Utilisateur) -> None:
        self.db.add(utilisateur)
        self.db.flush()

    def delete(self, utilisateur: Utilisateur) -> None:
        self.db.delete(utilisateur)
        self.db.flush()

    def commit(self) -> None:
        self.db.commit()
