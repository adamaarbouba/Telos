from dataclasses import dataclass
from enum import StrEnum

from app.modules.colis.enums import Priorite, StatutColis


class ColisEtat(StrEnum):
    EN_COURS = "EN_COURS"  # every status before LIVRE
    LIVRE = "LIVRE"


@dataclass
class ColisFilters:
    """Every filter is optional; the ones that are set are combined with AND."""

    statut: StatutColis | None = None
    id_zone: int | None = None
    ville: str | None = None
    priorite: Priorite | None = None
    id_livreur: int | None = None
    id_client: int | None = None
    etat: ColisEtat | None = None
    q: str | None = None


class ColisSort(StrEnum):
    """The only accepted sort values. A leading "-" means descending."""

    DATE_ASC = "date_creation"
    DATE_DESC = "-date_creation"
    PRIORITE_ASC = "priorite"
    PRIORITE_DESC = "-priorite"
    STATUT_ASC = "statut"
    STATUT_DESC = "-statut"
    VILLE_ASC = "ville_destination"
    VILLE_DESC = "-ville_destination"
