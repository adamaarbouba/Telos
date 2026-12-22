from abc import ABC, abstractmethod

from app.core.pagination import PageParams
from app.modules.livreurs.models import Livreur
from app.modules.livreurs.schemas import LivreurRequest


class LivreurService(ABC):
    """The contract: what can be done with livreurs."""

    @abstractmethod
    def create(self, data: LivreurRequest) -> Livreur: ...

    @abstractmethod
    def get(self, livreur_id: int) -> Livreur: ...

    @abstractmethod
    def list(
        self, params: PageParams, q: str | None = None
    ) -> tuple[list[Livreur], int]: ...

    @abstractmethod
    def update(self, livreur_id: int, data: LivreurRequest) -> Livreur: ...

    @abstractmethod
    def delete(self, livreur_id: int) -> None: ...

    @abstractmethod
    def has_undelivered_colis(self, livreur_id: int) -> bool: ...
