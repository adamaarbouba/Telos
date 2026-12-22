from fastapi import APIRouter, Depends

from app.core.pagination import Page, PageParams
from app.modules.colis import mapper
from app.modules.colis.dependencies import get_colis_service
from app.modules.colis.enums import Priorite, StatutColis
from app.modules.colis.filters import ColisFilters, ColisSort
from app.modules.colis.schemas import (
    AssignLivreurRequest,
    ColisResponse,
    ColisUpdateRequest,
    PrioriteUpdateRequest,
)
from app.modules.colis.service import ColisService
from app.modules.historique import mapper as historique_mapper
from app.modules.historique.schemas import HistoriqueResponse

router = APIRouter(tags=["colis (gestion)"])  # for the gestionnaire


def colis_filters(
    statut: StatutColis | None = None,
    id_zone: int | None = None,
    ville: str | None = None,
    priorite: Priorite | None = None,
    id_livreur: int | None = None,
    q: str | None = None,
) -> ColisFilters:
    return ColisFilters(statut, id_zone, ville, priorite, id_livreur, q=q)


@router.get("/colis", response_model=Page[ColisResponse])
def list_colis(
    filters: ColisFilters = Depends(colis_filters),
    sort: ColisSort = ColisSort.DATE_DESC,
    params: PageParams = Depends(),
    service: ColisService = Depends(get_colis_service),
):
    return mapper.to_page(service.search(filters, sort, params), params)


@router.get("/colis/{colis_id}", response_model=ColisResponse)
def get_colis(colis_id: int, service: ColisService = Depends(get_colis_service)):
    return mapper.to_response(service.get(colis_id))


@router.put("/colis/{colis_id}", response_model=ColisResponse)
def update_colis(
    colis_id: int,
    data: ColisUpdateRequest,
    service: ColisService = Depends(get_colis_service),
):
    return mapper.to_response(service.update(colis_id, data))


@router.patch("/colis/{colis_id}/priorite", response_model=ColisResponse)
def update_priorite(
    colis_id: int,
    data: PrioriteUpdateRequest,
    service: ColisService = Depends(get_colis_service),
):
    return mapper.to_response(service.update_priorite(colis_id, data))


@router.delete("/colis/{colis_id}", status_code=204)
def delete_colis(colis_id: int, service: ColisService = Depends(get_colis_service)):
    service.delete(colis_id)


@router.put("/colis/{colis_id}/livreur", response_model=ColisResponse)
def assign_livreur(
    colis_id: int,
    data: AssignLivreurRequest,
    service: ColisService = Depends(get_colis_service),
):
    return mapper.to_response(service.assign_livreur(colis_id, data))


@router.get("/colis/{colis_id}/historique", response_model=list[HistoriqueResponse])
def get_history(colis_id: int, service: ColisService = Depends(get_colis_service)):
    return [historique_mapper.to_response(x) for x in service.history(colis_id)]

