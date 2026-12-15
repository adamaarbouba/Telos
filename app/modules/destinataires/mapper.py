from app.modules.destinataires.models import Destinataire
from app.modules.destinataires.schemas import DestinataireRequest, DestinataireResponse


def to_model(data: DestinataireRequest) -> Destinataire:
    return Destinataire(**data.model_dump())


def to_response(destinataire: Destinataire) -> DestinataireResponse:
    return DestinataireResponse(
        id=destinataire.id,
        nom=destinataire.nom,
        prenom=destinataire.prenom,
        email=destinataire.email,
        telephone=destinataire.telephone,
        adresse=destinataire.adresse,
    )
