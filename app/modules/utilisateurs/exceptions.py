from app.core.exceptions import ConflictException, NotFoundException


class UtilisateurNotFoundException(NotFoundException):
    def __init__(self, utilisateur_id: int):
        super().__init__(f"Utilisateur {utilisateur_id} not found")


class UtilisateurEmailAlreadyUsedException(ConflictException):
    def __init__(self, email: str):
        super().__init__(f"Email {email} is already used by an account")


class RecordAlreadyLinkedException(ConflictException):
    def __init__(self, kind: str, record_id: int):
        super().__init__(f"{kind} {record_id} already has an account")


class CannotDeleteOwnAccountException(ConflictException):
    def __init__(self):
        super().__init__("Vous ne pouvez pas supprimer votre propre compte")


class LivreurHasUndeliveredColisException(ConflictException):
    def __init__(self, livreur_id: int):
        super().__init__(
            f"Account cannot be deleted: livreur {livreur_id} still has undelivered colis"
        )
