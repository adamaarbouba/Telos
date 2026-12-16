from abc import ABC, abstractmethod

from app.modules.colis.models import Colis
from app.modules.colis.schemas import (
    ColisCreateRequest,
    ColisUpdateRequest,
    PrioriteUpdateRequest,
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
