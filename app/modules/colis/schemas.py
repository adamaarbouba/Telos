from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.modules.colis.enums import Priorite, StatutColis


class ColisCreateRequest(BaseModel):
    """What a client sends to ask for a delivery."""

    model_config = ConfigDict(str_strip_whitespace=True)

    description: str = Field(min_length=1)
    # in kg, strictly positive, at most 2 decimals
    poids: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    ville_destination: str = Field(min_length=1, max_length=100)
    priorite: Priorite = Priorite.NORMALE
    id_destinataire: int
    id_zone: int


class ColisUpdateRequest(BaseModel):
    """The fields that can still change. Anything else (statut, numero, client,
    date) is refused with 422."""

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    description: str = Field(min_length=1)
    poids: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    ville_destination: str = Field(min_length=1, max_length=100)
    id_destinataire: int
    id_zone: int


class PrioriteUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    priorite: Priorite


class AssignLivreurRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id_livreur: int


class StatutUpdateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    statut: StatutColis
    commentaire: str | None = None


class ColisResponse(BaseModel):
    """What the API sends back."""

    id: int
    numero_suivi: str
    description: str
    poids: Decimal
    statut: StatutColis
    priorite: Priorite
    ville_destination: str
    date_creation: datetime
    chemin_preuve_livraison: str | None
    id_client_expediteur: int
    id_destinataire: int
    id_zone: int
    id_livreur: int | None
