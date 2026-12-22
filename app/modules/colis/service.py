from abc import ABC, abstractmethod
from typing import BinaryIO

from app.core.pagination import PageParams
from app.modules.colis.filters import ColisFilters, ColisSort
from app.modules.colis.models import Colis
from app.modules.historique.models import HistoriqueLivraison
from app.modules.colis.schemas import (
    AssignLivreurRequest,
    ColisCreateRequest,
    ColisUpdateRequest,
    PrioriteUpdateRequest,
    StatutUpdateRequest,
)


class ColisService(ABC):
    """The contract: what can be done with colis."""

    @abstractmethod
    def create(self, client_id: int, data: ColisCreateRequest) -> Colis: ...

    @abstractmethod
    def update(self, colis_id: int, data: ColisUpdateRequest) -> Colis: ...

    @abstractmethod
    def update_priorite(self, colis_id: int, data: PrioriteUpdateRequest) -> Colis: ...

    @abstractmethod
    def delete(self, colis_id: int) -> None: ...

    @abstractmethod
    def assign_livreur(self, colis_id: int, data: AssignLivreurRequest) -> Colis: ...

    @abstractmethod
    def advance_status(
        self, livreur_id: int, colis_id: int, data: StatutUpdateRequest
    ) -> Colis: ...

    @abstractmethod
    def upload_proof(self, livreur_id: int, colis_id: int, file: BinaryIO) -> Colis: ...

    @abstractmethod
    def get(self, colis_id: int) -> Colis: ...

    @abstractmethod
    def search(
        self, filters: ColisFilters, sort: ColisSort, params: PageParams
    ) -> tuple[list[Colis], int]: ...

    @abstractmethod
    def search_for_livreur(
        self, livreur_id: int, filters: ColisFilters, params: PageParams
    ) -> tuple[list[Colis], int]:
        """The colis assigned to one livreur, highest priority first."""

    @abstractmethod
    def search_for_client(
        self, client_id: int, filters: ColisFilters, params: PageParams
    ) -> tuple[list[Colis], int]:
        """The colis sent by one client, newest first."""

    @abstractmethod
    def suivre(self, numero_suivi: str) -> tuple[Colis, list[HistoriqueLivraison]]: ...

    @abstractmethod
    def history(self, colis_id: int) -> list[HistoriqueLivraison]: ...
