from fastapi import APIRouter, Depends

from app.modules.colis.dependencies import get_colis_service
from app.modules.colis.service import ColisService
from app.modules.historique import mapper as historique_mapper
from app.modules.historique.schemas import SuiviResponse

router = APIRouter(tags=["suivi"])  # public: for the destinataire


@router.get("/suivi/{numero_suivi}", response_model=SuiviResponse)
def track_colis(
    numero_suivi: str, service: ColisService = Depends(get_colis_service)
):
    colis, history = service.track(numero_suivi)
    return SuiviResponse(
        numero_suivi=colis.numero_suivi,
        statut=colis.statut,
        historique=[historique_mapper.to_suivi_entry(x) for x in history],
    )
