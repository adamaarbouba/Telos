from fastapi import APIRouter, Depends, UploadFile

from app.core.pagination import Page, PageParams
from app.modules.colis import mapper
from app.modules.colis.dependencies import get_colis_service
from app.modules.colis.enums import Priorite, StatutColis
from app.modules.colis.filters import ColisEtat, ColisFilters, ColisSort
from app.modules.colis.schemas import (
    AssignLivreurRequest,
    ColisCreateRequest,
    ColisResponse,
    ColisUpdateRequest,
    PrioriteUpdateRequest,
    StatutUpdateRequest,
)
from app.modules.colis.service import ColisService
from app.modules.historique import mapper as historique_mapper
from app.modules.historique.schemas import HistoriqueResponse, SuiviResponse

router = APIRouter(tags=["colis"])
suivi_router = APIRouter(tags=["suivi"])  # public: for the destinataire


def colis_filters(
    statut: StatutColis | None = None,
    id_zone: int | None = None,
    ville: str | None = None,
    priorite: Priorite | None = None,
    id_livreur: int | None = None,
    q: str | None = None,
) -> ColisFilters:
    return ColisFilters(statut, id_zone, ville, priorite, id_livreur, q=q)


def to_page(result: tuple, params: PageParams) -> Page[ColisResponse]:
    items, total = result
    return Page.create([mapper.to_response(x) for x in items], total, params)


@router.get("/colis", response_model=Page[ColisResponse])
def list_colis(
    filters: ColisFilters = Depends(colis_filters),
    sort: ColisSort = ColisSort.DATE_DESC,
    params: PageParams = Depends(),
    service: ColisService = Depends(get_colis_service),
):
    return to_page(service.search(filters, sort, params), params)


@router.get("/colis/{colis_id}", response_model=ColisResponse)
def get_colis(colis_id: int, service: ColisService = Depends(get_colis_service)):
    return mapper.to_response(service.get(colis_id))


@router.post("/clients/{client_id}/colis", status_code=201, response_model=ColisResponse)
def create_colis(
    client_id: int,
    data: ColisCreateRequest,
    service: ColisService = Depends(get_colis_service),
):
    return mapper.to_response(service.create(client_id, data))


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


@router.patch(
    "/livreurs/{livreur_id}/colis/{colis_id}/statut", response_model=ColisResponse
)
def advance_status(
    livreur_id: int,
    colis_id: int,
    data: StatutUpdateRequest,
    service: ColisService = Depends(get_colis_service),
):
    return mapper.to_response(service.advance_status(livreur_id, colis_id, data))


@router.put(
    "/livreurs/{livreur_id}/colis/{colis_id}/preuve", response_model=ColisResponse
)
def upload_proof(
    livreur_id: int,
    colis_id: int,
    file: UploadFile,
    service: ColisService = Depends(get_colis_service),
):
    return mapper.to_response(service.upload_proof(livreur_id, colis_id, file.file))


@router.get("/livreurs/{livreur_id}/colis", response_model=Page[ColisResponse])
def list_livreur_colis(
    livreur_id: int,
    priorite: Priorite | None = None,
    id_zone: int | None = None,
    ville: str | None = None,
    params: PageParams = Depends(),
    service: ColisService = Depends(get_colis_service),
):
    filters = ColisFilters(priorite=priorite, id_zone=id_zone, ville=ville)
    return to_page(service.search_for_livreur(livreur_id, filters, params), params)


@router.get("/clients/{client_id}/colis", response_model=Page[ColisResponse])
def list_client_colis(
    client_id: int,
    etat: ColisEtat | None = None,
    statut: StatutColis | None = None,
    params: PageParams = Depends(),
    service: ColisService = Depends(get_colis_service),
):
    filters = ColisFilters(etat=etat, statut=statut)
    return to_page(service.search_for_client(client_id, filters, params), params)


@suivi_router.get("/suivi/{numero_suivi}", response_model=SuiviResponse)
def track_colis(
    numero_suivi: str, service: ColisService = Depends(get_colis_service)
):
    colis, history = service.track(numero_suivi)
    return SuiviResponse(
        numero_suivi=colis.numero_suivi,
        statut=colis.statut,
        historique=[historique_mapper.to_suivi_entry(x) for x in history],
    )


@router.get("/colis/{colis_id}/historique", response_model=list[HistoriqueResponse])
def get_history(colis_id: int, service: ColisService = Depends(get_colis_service)):
    return [historique_mapper.to_response(x) for x in service.history(colis_id)]
