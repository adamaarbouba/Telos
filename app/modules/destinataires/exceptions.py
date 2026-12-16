from app.core.exceptions import ConflictException, NotFoundException


class DestinataireNotFoundException(NotFoundException):
    def __init__(self, destinataire_id: int):
        super().__init__(f"Destinataire {destinataire_id} not found")


class DestinataireInUseException(ConflictException):
    def __init__(self, destinataire_id: int):
        super().__init__(f"Destinataire {destinataire_id} cannot be deleted: linked to a colis")
