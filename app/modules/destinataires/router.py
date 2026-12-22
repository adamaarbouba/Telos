from fastapi import APIRouter, Depends

from app.core.pagination import Page, PageParams
from app.modules.auth.dependencies import (
    get_gestionnaire,
    get_gestionnaire_ou_client,
)
from app.modules.destinataires import mapper
from app.modules.destinataires.dependencies import get_destinataire_service
from app.modules.destinataires.schemas import DestinataireRequest, DestinataireResponse
from app.modules.destinataires.service import DestinataireService

router = APIRouter(prefix="/destinataires", tags=["destinataires"])


@router.post(
    "",
    status_code=201,
    response_model=DestinataireResponse,
    dependencies=[Depends(get_gestionnaire_ou_client)],
)
def create_destinataire(
    data: DestinataireRequest,
    service: DestinataireService = Depends(get_destinataire_service),
):
    return mapper.to_response(service.create(data))


@router.get(
    "",
    response_model=Page[DestinataireResponse],
    dependencies=[Depends(get_gestionnaire)],
)
def list_destinataires(
    params: PageParams = Depends(),
    service: DestinataireService = Depends(get_destinataire_service),
):
    items, total = service.list(params)
    return Page.create([mapper.to_response(x) for x in items], total, params)


@router.get(
    "/{destinataire_id}",
    response_model=DestinataireResponse,
    dependencies=[Depends(get_gestionnaire)],
)
def get_destinataire(
    destinataire_id: int,
    service: DestinataireService = Depends(get_destinataire_service),
):
    return mapper.to_response(service.get(destinataire_id))


@router.put(
    "/{destinataire_id}",
    response_model=DestinataireResponse,
    dependencies=[Depends(get_gestionnaire)],
)
def update_destinataire(
    destinataire_id: int,
    data: DestinataireRequest,
    service: DestinataireService = Depends(get_destinataire_service),
):
    return mapper.to_response(service.update(destinataire_id, data))


@router.delete(
    "/{destinataire_id}",
    status_code=204,
    dependencies=[Depends(get_gestionnaire)],
)
def delete_destinataire(
    destinataire_id: int,
    service: DestinataireService = Depends(get_destinataire_service),
):
    service.delete(destinataire_id)
