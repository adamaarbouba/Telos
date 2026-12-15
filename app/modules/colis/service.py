from abc import ABC, abstractmethod

from app.modules.colis.models import Colis
from app.modules.colis.schemas import ColisCreateRequest


class ColisService(ABC):
    """The contract: what can be done with colis."""

    @abstractmethod
    def create(self, client_id: int, data: ColisCreateRequest) -> Colis: ...
