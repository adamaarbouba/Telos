from fastapi import APIRouter, Depends, UploadFile

from app.core.pagination import Page, PageParams
from app.modules.auth.dependencies import get_livreur_proprietaire
from app.modules.colis import mapper
from app.modules.colis.dependencies import get_colis_service
from app.modules.colis.enums import Priorite
from app.modules.colis.filters import ColisFilters
from app.modules.colis.schemas import ColisResponse, StatutUpdateRequest
from app.modules.colis.service import ColisService

router = APIRouter(
    tags=["colis (livreur)"], dependencies=[Depends(get_livreur_proprietaire)]
)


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
    return mapper.to_page(service.search_for_livreur(livreur_id, filters, params), params)
