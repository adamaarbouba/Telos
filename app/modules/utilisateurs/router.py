from fastapi import APIRouter, Depends

from app.modules.utilisateurs import mapper
from app.modules.utilisateurs.dependencies import get_utilisateur_service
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
