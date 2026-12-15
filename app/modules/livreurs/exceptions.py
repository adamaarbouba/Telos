from app.core.exceptions import NotFoundException


class LivreurNotFoundException(NotFoundException):
    def __init__(self, livreur_id: int):
        super().__init__(f"Livreur {livreur_id} not found")
