from dataclasses import dataclass
from enum import StrEnum

from app.modules.colis.enums import Priorite, StatutColis


@dataclass
class ColisFilters:
    """Every filter is optional; the ones that are set are combined with AND."""

    statut: StatutColis | None = None
    id_zone: int | None = None
    ville: str | None = None
    priorite: Priorite | None = None
    id_livreur: int | None = None
