from fastapi import APIRouter, Depends

from app.core.pagination import Page, PageParams
from app.modules.clients import mapper
from app.modules.clients.dependencies import get_client_service
from app.modules.clients.schemas import ClientRequest, ClientResponse
from app.modules.clients.service import ClientService

router = APIRouter(prefix="/clients", tags=["clients"])


@router.post("", status_code=201, response_model=ClientResponse)
def create_client(
    data: ClientRequest, service: ClientService = Depends(get_client_service)
):
    return mapper.to_response(service.create(data))


@router.get("", response_model=Page[ClientResponse])
def list_clients(
    q: str | None = None,
    params: PageParams = Depends(),
    service: ClientService = Depends(get_client_service),
):
    clients, total = service.list(params, q)
    return Page.create([mapper.to_response(x) for x in clients], total, params)


@router.get("/{client_id}", response_model=ClientResponse)
def get_client(client_id: int, service: ClientService = Depends(get_client_service)):
    return mapper.to_response(service.get(client_id))


@router.put("/{client_id}", response_model=ClientResponse)
def update_client(
    client_id: int,
    data: ClientRequest,
    service: ClientService = Depends(get_client_service),
):
    return mapper.to_response(service.update(client_id, data))


@router.delete("/{client_id}", status_code=204)
def delete_client(
    client_id: int, service: ClientService = Depends(get_client_service)
):
    service.delete(client_id)
