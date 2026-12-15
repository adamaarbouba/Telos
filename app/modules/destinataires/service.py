from abc import ABC, abstractmethod

from app.core.pagination import PageParams
from app.modules.destinataires.models import Destinataire
from app.modules.destinataires.schemas import DestinataireRequest


class DestinataireService(ABC):
    """The contract: what can be done with destinataires."""

    @abstractmethod
    def create(self, data: DestinataireRequest) -> Destinataire: ...

    @abstractmethod
    def get(self, destinataire_id: int) -> Destinataire: ...

    @abstractmethod
    def list(self, params: PageParams) -> tuple[list[Destinataire], int]: ...

    @abstractmethod
    def update(self, destinataire_id: int, data: DestinataireRequest) -> Destinataire: ...

    @abstractmethod
    def delete(self, destinataire_id: int) -> None: ...
