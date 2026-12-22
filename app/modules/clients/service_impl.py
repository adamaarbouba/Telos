from app.core.pagination import PageParams
from app.core.ports import ColisUsageChecker
from app.modules.clients import mapper
from app.modules.clients.exceptions import (
    ClientHasAccountException,
    ClientInUseException,
    ClientNotFoundException,
    EmailAlreadyUsedException,
)
from app.modules.clients.models import ClientExpediteur
from app.modules.clients.repository import ClientRepository
from app.modules.clients.schemas import ClientRequest
from app.modules.clients.service import ClientService


class ClientServiceImpl(ClientService):
    """The business rules for clients."""

    def __init__(self, repository: ClientRepository, colis_checker: ColisUsageChecker):
        self.repository = repository
        self.colis_checker = colis_checker

    def create(self, data: ClientRequest) -> ClientExpediteur:
        self._check_email_is_free(data.email)
        client = mapper.to_model(data)
        self.repository.add(client)
        self.repository.commit()
        return client

    def get(self, client_id: int) -> ClientExpediteur:
        client = self.repository.get(client_id)
        if client is None:
            raise ClientNotFoundException(client_id)
        return client

    def list(
        self, params: PageParams, q: str | None = None
    ) -> tuple[list[ClientExpediteur], int]:
        return self.repository.list(params, q)

    def update(self, client_id: int, data: ClientRequest) -> ClientExpediteur:
        client = self.get(client_id)
        if data.email != client.email:
            self._check_email_is_free(data.email)
        client.nom = data.nom
        client.prenom = data.prenom
        client.email = data.email
        client.telephone = data.telephone
        client.adresse = data.adresse
        self.repository.commit()
        return client

    def delete(self, client_id: int) -> None:
        client = self.get(client_id)
        if client.compte is not None:
            raise ClientHasAccountException(client_id)
        if self.colis_checker.exists_for_client(client_id):
            raise ClientInUseException(client_id)
        self.repository.delete(client)
        self.repository.commit()

    def _check_email_is_free(self, email: str) -> None:
        if self.repository.get_by_email(email):
            raise EmailAlreadyUsedException(email)
