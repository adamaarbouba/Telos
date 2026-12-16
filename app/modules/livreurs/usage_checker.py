from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.ports import LivreurUsageChecker
from app.modules.livreurs.repository import LivreurRepository


class LivreurUsageCheckerImpl(LivreurUsageChecker):
    """Uses only the livreur repository, so other modules never see livreur internals."""

    def __init__(self, repository: LivreurRepository):
        self.repository = repository

    def exists_for_zone(self, zone_id: int) -> bool:
        return self.repository.exists_for_zone(zone_id)


def get_livreur_usage_checker(db: Session = Depends(get_db)) -> LivreurUsageChecker:
    return LivreurUsageCheckerImpl(LivreurRepository(db))
