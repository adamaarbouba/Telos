from app.core.exceptions import ConflictException, NotFoundException
from app.modules.colis.enums import StatutColis


class ColisNotFoundException(NotFoundException):
    def __init__(self, colis_id: int):
        super().__init__(f"Colis {colis_id} not found")


class ColisNotDeletableException(ConflictException):
    def __init__(self, statut: StatutColis):
        super().__init__(f"Only a CREE colis can be deleted, this one is {statut}")


class ColisNotEditableException(ConflictException):
    def __init__(self, statut: StatutColis):
        super().__init__(f"This change is not allowed when the colis is {statut}")
