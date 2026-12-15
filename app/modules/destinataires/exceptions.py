from app.core.exceptions import NotFoundException


class DestinataireNotFoundException(NotFoundException):
    def __init__(self, destinataire_id: int):
        super().__init__(f"Destinataire {destinataire_id} not found")
