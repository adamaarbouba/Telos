from abc import ABC, abstractmethod

from app.core.pagination import PageParams
from app.modules.clients.models import ClientExpediteur
from app.modules.clients.schemas import ClientRequest


class ClientService(ABC):
    """The contract: what can be done with clients."""

    @abstractmethod
    def create(self, data: ClientRequest) -> ClientExpediteur: ...

    @abstractmethod
    def get(self, client_id: int) -> ClientExpediteur: ...

    @abstractmethod
    def list(
        self, params: PageParams, q: str | None = None
    ) -> tuple[list[ClientExpediteur], int]: ...

    @abstractmethod
    def update(self, client_id: int, data: ClientRequest) -> ClientExpediteur: ...

    @abstractmethod
    def delete(self, client_id: int) -> None: ...
