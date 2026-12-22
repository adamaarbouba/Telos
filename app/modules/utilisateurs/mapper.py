from app.modules.utilisateurs.models import Utilisateur
from app.modules.utilisateurs.schemas import UtilisateurRequest, UtilisateurResponse


def to_model(data: UtilisateurRequest, password_hash: str) -> Utilisateur:
    return Utilisateur(
        email=data.email,
        mot_de_passe_hash=password_hash,
        role=data.role,
        id_livreur=data.id_livreur,
        id_client_expediteur=data.id_client_expediteur,
    )


def to_response(utilisateur: Utilisateur) -> UtilisateurResponse:
    return UtilisateurResponse(
        id=utilisateur.id,
        email=utilisateur.email,
        role=utilisateur.role,
        date_creation=utilisateur.date_creation,
        id_livreur=utilisateur.id_livreur,
        id_client_expediteur=utilisateur.id_client_expediteur,
    )
