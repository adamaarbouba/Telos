from abc import ABC, abstractmethod

from app.core.pagination import PageParams
from app.modules.utilisateurs.enums import RoleUtilisateur
from app.modules.utilisateurs.models import Utilisateur
from app.modules.utilisateurs.schemas import UtilisateurRequest


class UtilisateurService(ABC):
    """The contract: how a gestionnaire manages accounts."""

    @abstractmethod
    def create(self, data: UtilisateurRequest) -> Utilisateur: ...

    @abstractmethod
    def delete(self, utilisateur_id: int, connected: Utilisateur) -> None: ...

    @abstractmethod
    def get(self, utilisateur_id: int) -> Utilisateur: ...

    @abstractmethod
    def list(
        self, params: PageParams, role: RoleUtilisateur | None = None
    ) -> tuple[list[Utilisateur], int]: ...
