from app.modules.historique.models import HistoriqueLivraison
from app.modules.historique.schemas import HistoriqueResponse, SuiviEntry


def to_response(entry: HistoriqueLivraison) -> HistoriqueResponse:
    return HistoriqueResponse(
        statut=entry.statut,
        date_changement=entry.date_changement,
        commentaire=entry.commentaire,
    )


def to_suivi_entry(entry: HistoriqueLivraison) -> SuiviEntry:
    return SuiviEntry(statut=entry.statut, date_changement=entry.date_changement)
