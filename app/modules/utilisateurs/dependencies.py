from fastapi import Depends

from app.modules.auth.dependencies import get_utilisateur_repository
from app.modules.clients.dependencies import get_client_service
from app.modules.clients.service import ClientService
from app.modules.livreurs.dependencies import get_livreur_service
from app.modules.livreurs.service import LivreurService
from app.modules.utilisateurs.repository import UtilisateurRepository
from app.modules.utilisateurs.service import UtilisateurService
from app.modules.utilisateurs.service_impl import UtilisateurServiceImpl


def get_utilisateur_service(
    repository: UtilisateurRepository = Depends(get_utilisateur_repository),
    livreur_service: LivreurService = Depends(get_livreur_service),
    client_service: ClientService = Depends(get_client_service),
) -> UtilisateurService:
    return UtilisateurServiceImpl(repository, livreur_service, client_service)
