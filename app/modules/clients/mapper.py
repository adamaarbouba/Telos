from app.modules.clients.models import ClientExpediteur
from app.modules.clients.schemas import ClientRequest, ClientResponse


def to_model(data: ClientRequest) -> ClientExpediteur:
    return ClientExpediteur(**data.model_dump())


def to_response(client: ClientExpediteur) -> ClientResponse:
    return ClientResponse(
        id=client.id,
        nom=client.nom,
        prenom=client.prenom,
        email=client.email,
        telephone=client.telephone,
        adresse=client.adresse,
    )
