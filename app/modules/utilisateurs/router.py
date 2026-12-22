from fastapi import APIRouter, Depends

from app.core.pagination import Page, PageParams
from app.modules.auth.dependencies import get_gestionnaire
from app.modules.utilisateurs import mapper
from app.modules.utilisateurs.dependencies import get_utilisateur_service
from app.modules.utilisateurs.enums import RoleUtilisateur
from app.modules.utilisateurs.models import Utilisateur
from app.modules.utilisateurs.schemas import UtilisateurRequest, UtilisateurResponse
from app.modules.utilisateurs.service import UtilisateurService

# the whole router is for the gestionnaire only (guard set in main.py)
router = APIRouter(prefix="/utilisateurs", tags=["utilisateurs"])


@router.post("", status_code=201, response_model=UtilisateurResponse)
def create_utilisateur(
    data: UtilisateurRequest,
    service: UtilisateurService = Depends(get_utilisateur_service),
):
    return mapper.to_response(service.create(data))


@router.get("", response_model=Page[UtilisateurResponse])
def list_utilisateurs(
    role: RoleUtilisateur | None = None,
    params: PageParams = Depends(),
    service: UtilisateurService = Depends(get_utilisateur_service),
):
    utilisateurs, total = service.list(params, role)
    return Page.create([mapper.to_response(u) for u in utilisateurs], total, params)


@router.get("/{utilisateur_id}", response_model=UtilisateurResponse)
def get_utilisateur(
    utilisateur_id: int,
    service: UtilisateurService = Depends(get_utilisateur_service),
):
    return mapper.to_response(service.get(utilisateur_id))


@router.delete("/{utilisateur_id}", status_code=204)
def delete_utilisateur(
    utilisateur_id: int,
    connected: Utilisateur = Depends(get_gestionnaire),
    service: UtilisateurService = Depends(get_utilisateur_service),
):
    service.delete(utilisateur_id, connected)
