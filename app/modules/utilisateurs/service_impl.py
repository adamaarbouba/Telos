from app.core.pagination import PageParams
from app.core.security import hash_password
from app.modules.clients.service import ClientService
from app.modules.livreurs.service import LivreurService
from app.modules.utilisateurs import mapper
from app.modules.utilisateurs.enums import RoleUtilisateur
from app.modules.utilisateurs.exceptions import (
    CannotDeleteOwnAccountException,
    LivreurHasUndeliveredColisException,
    RecordAlreadyLinkedException,
    UtilisateurEmailAlreadyUsedException,
    UtilisateurNotFoundException,
)
from app.modules.utilisateurs.models import Utilisateur
from app.modules.utilisateurs.repository import UtilisateurRepository
from app.modules.utilisateurs.schemas import UtilisateurRequest
from app.modules.utilisateurs.service import UtilisateurService


class UtilisateurServiceImpl(UtilisateurService):
    """The business rules for accounts."""

    def __init__(
        self,
        repository: UtilisateurRepository,
        livreur_service: LivreurService,
        client_service: ClientService,
    ):
        self.repository = repository
        self.livreur_service = livreur_service
        self.client_service = client_service

    def create(self, data: UtilisateurRequest) -> Utilisateur:
        # the role / record match was already checked (422) by the schema
        if self.repository.get_by_email(data.email) is not None:
            raise UtilisateurEmailAlreadyUsedException(data.email)
        if data.id_livreur is not None:
            self.livreur_service.get(data.id_livreur)  # 404 if no such record
            if self.repository.get_by_livreur_id(data.id_livreur) is not None:
                raise RecordAlreadyLinkedException("Livreur", data.id_livreur)
        if data.id_client_expediteur is not None:
            self.client_service.get(data.id_client_expediteur)  # 404 if no such record
            if self.repository.get_by_client_id(data.id_client_expediteur) is not None:
                raise RecordAlreadyLinkedException("Client", data.id_client_expediteur)
        utilisateur = mapper.to_model(data, hash_password(data.mot_de_passe))
        self.repository.add(utilisateur)
        self.repository.commit()
        return utilisateur

    def get(self, utilisateur_id: int) -> Utilisateur:
        utilisateur = self.repository.get_by_id(utilisateur_id)
        if utilisateur is None:
            raise UtilisateurNotFoundException(utilisateur_id)
        return utilisateur

    def list(
        self, params: PageParams, role: RoleUtilisateur | None = None
    ) -> tuple[list[Utilisateur], int]:
        return self.repository.list(params, role)

    def delete(self, utilisateur_id: int, connected: Utilisateur) -> None:
        utilisateur = self.get(utilisateur_id)
        if utilisateur.id == connected.id:
            raise CannotDeleteOwnAccountException()
        # nobody else could move the colis of a livreur who has no account any more
        if (
            utilisateur.id_livreur is not None
            and self.livreur_service.has_undelivered_colis(utilisateur.id_livreur)
        ):
            raise LivreurHasUndeliveredColisException(utilisateur.id_livreur)
        self.repository.delete(utilisateur)  # the livreur / client record stays
        self.repository.commit()
