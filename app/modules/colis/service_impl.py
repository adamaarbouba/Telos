from datetime import datetime
from typing import BinaryIO

from app.core.pagination import PageParams
from app.core.storage import FileStorage

from app.modules.clients.service import ClientService
from app.modules.colis import mapper
from app.modules.colis.enums import StatutColis
from app.modules.colis.exceptions import (
    ColisNotAssignableException,
    ColisNotDeletableException,
    ColisNotEditableException,
    ColisNotFoundException,
    InvalidTransitionException,
    LivreurNotAssignedException,
    LivreurZoneMismatchException,
    ProofNotAllowedException,
    ProofRequiredException,
    TrackingNumberNotFoundException,
)
from app.modules.colis.filters import ColisFilters, ColisSort
from app.modules.colis.models import Colis
from app.modules.colis.proof import read_proof
from app.modules.colis.repository import ColisRepository
from app.modules.colis.schemas import (
    AssignLivreurRequest,
    ColisCreateRequest,
    ColisUpdateRequest,
    PrioriteUpdateRequest,
    StatutUpdateRequest,
)
from app.modules.colis.service import ColisService
from app.modules.colis.transitions import is_allowed
from app.modules.destinataires.service import DestinataireService
from app.modules.historique.models import HistoriqueLivraison
from app.modules.historique.service import HistoriqueService
from app.modules.livreurs.service import LivreurService
from app.modules.zones.service import ZoneService


ASSIGNABLE_STATUSES = (StatutColis.CREE, StatutColis.COLLECTE, StatutColis.EN_STOCK)


class ColisServiceImpl(ColisService):
    """The business rules for colis."""

    def __init__(
        self,
        repository: ColisRepository,
        client_service: ClientService,
        destinataire_service: DestinataireService,
        zone_service: ZoneService,
        historique_service: HistoriqueService,
        livreur_service: LivreurService,
        storage: FileStorage,
    ):
        self.repository = repository
        self.client_service = client_service
        self.destinataire_service = destinataire_service
        self.zone_service = zone_service
        self.historique_service = historique_service
        self.livreur_service = livreur_service
        self.storage = storage

    def create(self, client_id: int, data: ColisCreateRequest) -> Colis:
        # client, destinataire and zone must exist (404 otherwise)
        self.client_service.get(client_id)
        self.destinataire_service.get(data.id_destinataire)
        self.zone_service.get(data.id_zone)

        colis = mapper.to_model(data, client_id, self._new_numero_suivi())
        self.repository.add(colis)
        self.historique_service.record(colis.id, StatutColis.CREE, "Colis created")
        self.repository.commit()  # colis and history line are saved together
        return colis

    def get(self, colis_id: int) -> Colis:
        colis = self.repository.get(colis_id)
        if colis is None:
            raise ColisNotFoundException(colis_id)
        return colis

    def search(
        self, filters: ColisFilters, sort: ColisSort, params: PageParams
    ) -> tuple[list[Colis], int]:
        return self.repository.search(filters, sort, params)

    def search_for_livreur(
        self, livreur_id: int, filters: ColisFilters, params: PageParams
    ) -> tuple[list[Colis], int]:
        self.livreur_service.get(livreur_id)  # 404 if unknown
        filters.id_livreur = livreur_id
        return self.repository.search(filters, ColisSort.PRIORITE_DESC, params)

    def search_for_client(
        self, client_id: int, filters: ColisFilters, params: PageParams
    ) -> tuple[list[Colis], int]:
        self.client_service.get(client_id)  # 404 if unknown
        filters.id_client = client_id
        return self.repository.search(filters, ColisSort.DATE_DESC, params)

    def suivre(self, numero_suivi: str) -> tuple[Colis, list[HistoriqueLivraison]]:
        colis = self.repository.get_by_numero(numero_suivi)
        if colis is None:
            raise TrackingNumberNotFoundException(numero_suivi)
        return colis, self.historique_service.list_for_colis(colis.id)

    def history(self, colis_id: int) -> list[HistoriqueLivraison]:
        self.get(colis_id)  # 404 if unknown
        return self.historique_service.list_for_colis(colis_id)

    def update(self, colis_id: int, data: ColisUpdateRequest) -> Colis:
        colis = self._get_for_update(colis_id)
        if colis.statut != StatutColis.CREE:
            raise ColisNotEditableException(colis.statut)
        self.destinataire_service.get(data.id_destinataire)
        self.zone_service.get(data.id_zone)

        zone_changed = data.id_zone != colis.id_zone
        for field, value in data.model_dump().items():
            setattr(colis, field, value)
        # the livreur belongs to the old zone, so the assignment no longer holds
        if zone_changed and colis.id_livreur is not None:
            self._cancel_assignment(colis)
        self.repository.commit()
        return colis

    def update_priorite(self, colis_id: int, data: PrioriteUpdateRequest) -> Colis:
        colis = self._get_for_update(colis_id)
        if colis.statut == StatutColis.LIVRE:
            raise ColisNotEditableException(colis.statut)
        colis.priorite = data.priorite
        self.repository.commit()
        return colis

    def _get_assigned(self, livreur_id: int, colis_id: int) -> Colis:
        colis = self._get_for_update(colis_id)
        if colis.id_livreur != livreur_id:
            raise LivreurNotAssignedException(livreur_id, colis_id)
        return colis

    def _cancel_assignment(self, colis: Colis) -> None:
        comment = f"Assignment of livreur {colis.id_livreur} cancelled: zone changed"
        colis.id_livreur = None
        self.historique_service.record(colis.id, colis.statut, comment)

    def _get_for_update(self, colis_id: int) -> Colis:
        colis = self.repository.get_for_update(colis_id)
        if colis is None:
            raise ColisNotFoundException(colis_id)
        return colis

    def delete(self, colis_id: int) -> None:
        colis = self._get_for_update(colis_id)
        if colis.statut != StatutColis.CREE:
            raise ColisNotDeletableException(colis.statut)
        self.repository.delete(colis)  # the database deletes its history too
        self.repository.commit()

    def assign_livreur(self, colis_id: int, data: AssignLivreurRequest) -> Colis:
        colis = self._get_for_update(colis_id)
        if colis.statut not in ASSIGNABLE_STATUSES:
            raise ColisNotAssignableException(colis.statut)
        livreur = self.livreur_service.get(data.id_livreur)
        if livreur.id_zone != colis.id_zone:
            raise LivreurZoneMismatchException(livreur.id, colis.id_zone)

        colis.id_livreur = livreur.id
        comment = f"Assigned to livreur {livreur.id} ({livreur.prenom} {livreur.nom})"
        self.historique_service.record(colis.id, colis.statut, comment)
        self.repository.commit()
        return colis

    def advance_status(
        self, livreur_id: int, colis_id: int, data: StatutUpdateRequest
    ) -> Colis:
        # this also means COLLECTE is impossible while no livreur is assigned
        colis = self._get_assigned(livreur_id, colis_id)
        if not is_allowed(colis.statut, data.statut):
            raise InvalidTransitionException(colis.statut, data.statut)
        if data.statut == StatutColis.LIVRE and not colis.chemin_preuve_livraison:
            raise ProofRequiredException()

        colis.statut = data.statut
        self.historique_service.record(colis.id, data.statut, data.commentaire)
        self.repository.commit()
        return colis

    def upload_proof(self, livreur_id: int, colis_id: int, file: BinaryIO) -> Colis:
        colis = self._get_assigned(livreur_id, colis_id)
        if colis.statut != StatutColis.EN_TRANSIT:
            raise ProofNotAllowedException(colis.statut)
        content, extension = read_proof(file)

        # new file, then commit, then remove the old file: the database never
        # points to a file that does not exist
        old_path = colis.chemin_preuve_livraison
        new_path = self.storage.save(content, extension)
        try:
            colis.chemin_preuve_livraison = new_path
            self.repository.commit()
        except Exception:
            self.storage.delete(new_path)
            raise
        if old_path:
            self.storage.delete(old_path)
        return colis

    def _new_numero_suivi(self) -> str:
        return f"SL-{datetime.now().year}-{self.repository.next_numero():06d}"
