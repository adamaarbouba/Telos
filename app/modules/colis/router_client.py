from fastapi import APIRouter, Depends

from app.core.pagination import Page, PageParams
from app.modules.auth.dependencies import get_client_proprietaire
from app.modules.colis import mapper
from app.modules.colis.dependencies import get_colis_service
from app.modules.colis.enums import StatutColis
from app.modules.colis.filters import ColisEtat, ColisFilters
from app.modules.colis.schemas import ColisCreateRequest, ColisResponse
from app.modules.colis.service import ColisService

router = APIRouter(
    tags=["colis (client)"], dependencies=[Depends(get_client_proprietaire)]
)


@router.post("/clients/{client_id}/colis", status_code=201, response_model=ColisResponse)
def create_colis(
    client_id: int,
    data: ColisCreateRequest,
    service: ColisService = Depends(get_colis_service),
):
    return mapper.to_response(service.create(client_id, data))


@router.get("/clients/{client_id}/colis", response_model=Page[ColisResponse])
def list_client_colis(
    client_id: int,
    etat: ColisEtat | None = None,
    statut: StatutColis | None = None,
    params: PageParams = Depends(),
    service: ColisService = Depends(get_colis_service),
):
    filters = ColisFilters(etat=etat, statut=statut)
    return mapper.to_page(service.search_for_client(client_id, filters, params), params)
