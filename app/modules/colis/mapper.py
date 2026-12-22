from app.core.pagination import Page, PageParams
from app.modules.colis.enums import StatutColis
from app.modules.colis.models import Colis
from app.modules.colis.schemas import ColisCreateRequest, ColisResponse


def to_model(data: ColisCreateRequest, client_id: int, numero_suivi: str) -> Colis:
    return Colis(
        numero_suivi=numero_suivi,
        description=data.description,
        poids=data.poids,
        statut=StatutColis.CREE,  # a new colis always starts here, with no livreur
        priorite=data.priorite,
        ville_destination=data.ville_destination,
        id_client_expediteur=client_id,
        id_destinataire=data.id_destinataire,
        id_zone=data.id_zone,
        id_livreur=None,
    )


def to_response(colis: Colis) -> ColisResponse:
    return ColisResponse(
        id=colis.id,
        numero_suivi=colis.numero_suivi,
        description=colis.description,
        poids=colis.poids,
        statut=colis.statut,
        priorite=colis.priorite,
        ville_destination=colis.ville_destination,
        date_creation=colis.date_creation,
        chemin_preuve_livraison=colis.chemin_preuve_livraison,
        id_client_expediteur=colis.id_client_expediteur,
        id_destinataire=colis.id_destinataire,
        id_zone=colis.id_zone,
        id_livreur=colis.id_livreur,
    )


def to_page(result: tuple, params: PageParams) -> Page[ColisResponse]:
    items, total = result
    return Page.create([to_response(x) for x in items], total, params)
