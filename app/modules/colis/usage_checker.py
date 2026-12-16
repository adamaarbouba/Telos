from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.ports import ColisUsageChecker
from app.modules.colis.repository import ColisRepository


class ColisUsageCheckerImpl(ColisUsageChecker):
    """Uses only the colis repository, so other modules never see colis internals."""

    def __init__(self, repository: ColisRepository):
        self.repository = repository

    def exists_for_zone(self, zone_id: int) -> bool:
        return self.repository.exists_for_zone(zone_id)

    def exists_for_client(self, client_id: int) -> bool:
        return self.repository.exists_for_client(client_id)

    def exists_for_destinataire(self, destinataire_id: int) -> bool:
        return self.repository.exists_for_destinataire(destinataire_id)

    def exists_for_livreur(self, livreur_id: int) -> bool:
        return self.repository.exists_for_livreur(livreur_id)

    def has_undelivered_for_livreur(self, livreur_id: int) -> bool:
        return self.repository.has_undelivered_for_livreur(livreur_id)


def get_colis_usage_checker(db: Session = Depends(get_db)) -> ColisUsageChecker:
    return ColisUsageCheckerImpl(ColisRepository(db))
