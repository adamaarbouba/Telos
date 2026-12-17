from datetime import datetime

from pydantic import BaseModel

from app.modules.colis.enums import StatutColis


class SuiviEntry(BaseModel):
    """One step as the public sees it: no comment, it can name the livreur."""

    statut: StatutColis
    date_changement: datetime


class HistoriqueResponse(SuiviEntry):
    commentaire: str | None


class SuiviResponse(BaseModel):
    numero_suivi: str
    statut: StatutColis
    historique: list[SuiviEntry]
