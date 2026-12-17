from app.modules.colis.enums import StatutColis
from app.modules.historique.models import HistoriqueLivraison
from app.modules.historique.repository import HistoriqueRepository
from app.modules.historique.service import HistoriqueService


class HistoriqueServiceImpl(HistoriqueService):
    def __init__(self, repository: HistoriqueRepository):
        self.repository = repository

    def record(
        self, id_colis: int, statut: StatutColis, commentaire: str | None = None
    ) -> HistoriqueLivraison:
        entry = HistoriqueLivraison(
            id_colis=id_colis, statut=statut, commentaire=commentaire
        )
        self.repository.add(entry)  # flush only: the use case commits
        return entry

    def list_for_colis(self, id_colis: int) -> list[HistoriqueLivraison]:
        return self.repository.list_for_colis(id_colis)
