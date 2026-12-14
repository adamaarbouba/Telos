from abc import ABC, abstractmethod

from app.core.pagination import PageParams
from app.modules.zones.models import Zone
from app.modules.zones.schemas import ZoneRequest


class ZoneService(ABC):
    """The contract: what can be done with zones."""

    @abstractmethod
    def create(self, data: ZoneRequest) -> Zone: ...

    @abstractmethod
    def get(self, zone_id: int) -> Zone: ...

    @abstractmethod
    def list(self, params: PageParams) -> tuple[list[Zone], int]: ...

    @abstractmethod
    def update(self, zone_id: int, data: ZoneRequest) -> Zone: ...

    @abstractmethod
    def delete(self, zone_id: int) -> None: ...
