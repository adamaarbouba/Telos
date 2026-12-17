from abc import ABC, abstractmethod

from app.modules.colis.enums import StatutColis
from app.modules.historique.models import HistoriqueLivraison


class HistoriqueService(ABC):
    """The contract: history lines can only be added, never changed."""

    @abstractmethod
    def record(
        self, id_colis: int, statut: StatutColis, commentaire: str | None = None
    ) -> HistoriqueLivraison:
        """Add one history line. It does NOT commit: the caller owns the transaction."""

    @abstractmethod
    def list_for_colis(self, id_colis: int) -> list[HistoriqueLivraison]:
        """All the lines of one colis, oldest first."""
