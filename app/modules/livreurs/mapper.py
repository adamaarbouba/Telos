from app.modules.livreurs.models import Livreur
from app.modules.livreurs.schemas import LivreurRequest, LivreurResponse


def to_model(data: LivreurRequest) -> Livreur:
    return Livreur(**data.model_dump())


def to_response(livreur: Livreur) -> LivreurResponse:
    return LivreurResponse(
        id=livreur.id,
        nom=livreur.nom,
        prenom=livreur.prenom,
        telephone=livreur.telephone,
        vehicule=livreur.vehicule,
        id_zone=livreur.id_zone,
    )
