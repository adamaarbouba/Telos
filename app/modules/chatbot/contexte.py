from app.modules.colis.models import Colis
from app.modules.historique.models import HistoriqueLivraison


def construire_contexte(colis: Colis, etapes: list[HistoriqueLivraison]) -> str:
    """The public tracking information as short text for the model.

    Only what GET /suivi shows: no name, phone, address, email, comment or livreur.
    """
    lignes = [
        "Informations du colis :",
        f"- Numéro de suivi : {colis.numero_suivi}",
        f"- Statut : {colis.statut}",
        f"- Priorité : {colis.priorite}",
        f"- Ville de destination : {colis.ville_destination}",
        f"- Date de création : {colis.date_creation:%Y-%m-%d %H:%M}",
        "Étapes :",
    ]
    lignes += [f"- {e.statut} : {e.date_changement:%Y-%m-%d %H:%M}" for e in etapes]
    return "\n".join(lignes)
