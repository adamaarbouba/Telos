from app.core.exceptions import ConflictException, NotFoundException


class LivreurNotFoundException(NotFoundException):
    def __init__(self, livreur_id: int):
        super().__init__(f"Livreur {livreur_id} not found")


class LivreurInUseException(ConflictException):
    def __init__(self, livreur_id: int):
        super().__init__(f"Livreur {livreur_id} cannot be deleted: linked to a colis")


class LivreurZoneChangeForbiddenException(ConflictException):
    def __init__(self, livreur_id: int):
        super().__init__(
            f"Livreur {livreur_id} cannot change zone: still has undelivered colis"
        )


class LivreurHasAccountException(ConflictException):
    def __init__(self, livreur_id: int):
        super().__init__(
            f"Livreur {livreur_id} cannot be deleted: delete its account first"
        )
