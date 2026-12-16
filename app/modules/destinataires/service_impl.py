from app.core.pagination import PageParams
from app.core.ports import ColisUsageChecker
from app.modules.destinataires import mapper
from app.modules.destinataires.exceptions import (
    DestinataireInUseException,
    DestinataireNotFoundException,
)
from app.modules.destinataires.models import Destinataire
from app.modules.destinataires.repository import DestinataireRepository
from app.modules.destinataires.schemas import DestinataireRequest
from app.modules.destinataires.service import DestinataireService


class DestinataireServiceImpl(DestinataireService):
    """The business rules for destinataires."""

    def __init__(
        self, repository: DestinataireRepository, colis_checker: ColisUsageChecker
    ):
        self.repository = repository
        self.colis_checker = colis_checker

    def create(self, data: DestinataireRequest) -> Destinataire:
        destinataire = mapper.to_model(data)
        self.repository.add(destinataire)
        self.repository.commit()
        return destinataire

    def get(self, destinataire_id: int) -> Destinataire:
        destinataire = self.repository.get(destinataire_id)
        if destinataire is None:
            raise DestinataireNotFoundException(destinataire_id)
        return destinataire

    def list(self, params: PageParams) -> tuple[list[Destinataire], int]:
        return self.repository.list(params)

    def update(self, destinataire_id: int, data: DestinataireRequest) -> Destinataire:
        destinataire = self.get(destinataire_id)
        destinataire.nom = data.nom
        destinataire.prenom = data.prenom
        destinataire.email = data.email
        destinataire.telephone = data.telephone
        destinataire.adresse = data.adresse
        self.repository.commit()
        return destinataire

    def delete(self, destinataire_id: int) -> None:
        destinataire = self.get(destinataire_id)
        if self.colis_checker.exists_for_destinataire(destinataire_id):
            raise DestinataireInUseException(destinataire_id)
        self.repository.delete(destinataire)
        self.repository.commit()
