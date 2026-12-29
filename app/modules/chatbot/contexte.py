from app.modules.colis.models import Colis
from app.modules.historique.models import HistoriqueLivraison

LIBELLES = {
    "fr": {
        "titre": "Informations du colis :",
        "numero": "Numéro de suivi",
        "statut": "Statut",
        "priorite": "Priorité",
        "ville": "Ville de destination",
        "creation": "Date de création",
        "etapes": "Étapes :",
    },
    "en": {
        "titre": "Parcel information:",
        "numero": "Tracking number",
        "statut": "Status",
        "priorite": "Priority",
        "ville": "Destination city",
        "creation": "Creation date",
        "etapes": "Steps:",
    },
}


def construire_contexte(
    colis: Colis, etapes: list[HistoriqueLivraison], langue: str = "fr"
) -> str:
    """The public tracking information as short text for the model.

    Only what GET /suivi shows: no name, phone, address, email, comment or livreur.
    """
    mots = LIBELLES.get(langue, LIBELLES["fr"])
    lignes = [
        mots["titre"],
        f"- {mots['numero']} : {colis.numero_suivi}",
        f"- {mots['statut']} : {colis.statut}",
        f"- {mots['priorite']} : {colis.priorite}",
        f"- {mots['ville']} : {colis.ville_destination}",
        f"- {mots['creation']} : {colis.date_creation:%Y-%m-%d %H:%M}",
        mots["etapes"],
    ]
    lignes += [f"- {e.statut} : {e.date_changement:%Y-%m-%d %H:%M}" for e in etapes]
    return "\n".join(lignes)
