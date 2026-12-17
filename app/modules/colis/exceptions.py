from app.core.exceptions import (
    ConflictException,
    ForbiddenException,
    NotFoundException,
    UnprocessableException,
)
from app.modules.colis.enums import StatutColis


class ColisNotFoundException(NotFoundException):
    def __init__(self, colis_id: int):
        super().__init__(f"Colis {colis_id} not found")


class TrackingNumberNotFoundException(NotFoundException):
    def __init__(self, numero_suivi: str):
        super().__init__(f"No colis with tracking number {numero_suivi}")


class ColisNotDeletableException(ConflictException):
    def __init__(self, statut: StatutColis):
        super().__init__(f"Only a CREE colis can be deleted, this one is {statut}")


class ColisNotEditableException(ConflictException):
    def __init__(self, statut: StatutColis):
        super().__init__(f"This change is not allowed when the colis is {statut}")


class ColisNotAssignableException(ConflictException):
    def __init__(self, statut: StatutColis):
        super().__init__(f"A livreur cannot be assigned when the colis is {statut}")


class InvalidTransitionException(ConflictException):
    def __init__(self, current: StatutColis, target: StatutColis):
        super().__init__(f"A colis cannot go from {current} to {target}")


class LivreurZoneMismatchException(UnprocessableException):
    def __init__(self, livreur_id: int, zone_id: int):
        super().__init__(f"Livreur {livreur_id} does not work in zone {zone_id}")


class LivreurNotAssignedException(ForbiddenException):
    def __init__(self, livreur_id: int, colis_id: int):
        super().__init__(f"Livreur {livreur_id} is not assigned to colis {colis_id}")


class InvalidProofException(UnprocessableException):
    pass


class ProofNotAllowedException(ConflictException):
    def __init__(self, statut: StatutColis):
        super().__init__(f"A proof can only be uploaded at EN_TRANSIT, not {statut}")


class ProofRequiredException(UnprocessableException):
    def __init__(self):
        super().__init__("A proof of delivery is required before LIVRE")
