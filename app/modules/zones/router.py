from fastapi import APIRouter, Depends

from app.core.pagination import Page, PageParams
from app.modules.auth.dependencies import (
    get_gestionnaire,
    get_gestionnaire_ou_client,
)
from app.modules.zones import mapper
from app.modules.zones.dependencies import get_zone_service
from app.modules.zones.schemas import ZoneRequest, ZoneResponse
from app.modules.zones.service import ZoneService

router = APIRouter(prefix="/zones", tags=["zones"])


@router.post(
    "",
    status_code=201,
    response_model=ZoneResponse,
    dependencies=[Depends(get_gestionnaire)],
)
def create_zone(data: ZoneRequest, service: ZoneService = Depends(get_zone_service)):
    return mapper.to_response(service.create(data))


@router.get(
    "",
    response_model=Page[ZoneResponse],
    dependencies=[Depends(get_gestionnaire_ou_client)],
)
def list_zones(
    params: PageParams = Depends(),
    service: ZoneService = Depends(get_zone_service),
):
    zones, total = service.list(params)
    return Page.create([mapper.to_response(z) for z in zones], total, params)


@router.get(
    "/{zone_id}",
    response_model=ZoneResponse,
    dependencies=[Depends(get_gestionnaire_ou_client)],
)
def get_zone(zone_id: int, service: ZoneService = Depends(get_zone_service)):
    return mapper.to_response(service.get(zone_id))


@router.put(
    "/{zone_id}",
    response_model=ZoneResponse,
    dependencies=[Depends(get_gestionnaire)],
)
def update_zone(
    zone_id: int,
    data: ZoneRequest,
    service: ZoneService = Depends(get_zone_service),
):
    return mapper.to_response(service.update(zone_id, data))


@router.delete("/{zone_id}", status_code=204, dependencies=[Depends(get_gestionnaire)])
def delete_zone(zone_id: int, service: ZoneService = Depends(get_zone_service)):
    service.delete(zone_id)
