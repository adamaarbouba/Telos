from fastapi import APIRouter, Depends, UploadFile

from app.modules.colis import mapper
from app.modules.colis.dependencies import get_colis_service
from app.modules.colis.schemas import (
    AssignLivreurRequest,
    ColisCreateRequest,
    ColisResponse,
    ColisUpdateRequest,
    PrioriteUpdateRequest,
    StatutUpdateRequest,
)
from app.modules.colis.service import ColisService

router = APIRouter(tags=["colis"])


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
