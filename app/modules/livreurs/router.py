from fastapi import APIRouter, Depends

from app.core.pagination import Page, PageParams
from app.modules.livreurs import mapper
from app.modules.livreurs.dependencies import get_livreur_service
from app.modules.livreurs.schemas import LivreurRequest, LivreurResponse
from app.modules.livreurs.service import LivreurService

router = APIRouter(prefix="/livreurs", tags=["livreurs"])


@router.post("", status_code=201, response_model=LivreurResponse)
def create_livreur(
    data: LivreurRequest, service: LivreurService = Depends(get_livreur_service)
):
    return mapper.to_response(service.create(data))


@router.get("", response_model=Page[LivreurResponse])
def list_livreurs(
    q: str | None = None,
    params: PageParams = Depends(),
    service: LivreurService = Depends(get_livreur_service),
):
    livreurs, total = service.list(params, q)
    return Page.create([mapper.to_response(x) for x in livreurs], total, params)


@router.get("/{livreur_id}", response_model=LivreurResponse)
def get_livreur(
    livreur_id: int, service: LivreurService = Depends(get_livreur_service)
):
    return mapper.to_response(service.get(livreur_id))


@router.put("/{livreur_id}", response_model=LivreurResponse)
def update_livreur(
    livreur_id: int,
    data: LivreurRequest,
    service: LivreurService = Depends(get_livreur_service),
):
    return mapper.to_response(service.update(livreur_id, data))


@router.delete("/{livreur_id}", status_code=204)
def delete_livreur(
    livreur_id: int, service: LivreurService = Depends(get_livreur_service)
):
    service.delete(livreur_id)
