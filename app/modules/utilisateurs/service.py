from abc import ABC, abstractmethod

from app.modules.utilisateurs.models import Utilisateur
from app.modules.utilisateurs.schemas import UtilisateurRequest


class UtilisateurService(ABC):
    """The contract: how a gestionnaire manages accounts."""

    @abstractmethod
    def create(self, data: UtilisateurRequest) -> Utilisateur: ...
