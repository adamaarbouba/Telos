from app.core.exceptions import ForbiddenException, UnauthorizedException


class InvalidCredentialsException(UnauthorizedException):
    def __init__(self):
        # same message for an unknown email and a wrong password,
        # so nobody can find out which emails have an account
        super().__init__("Email ou mot de passe incorrect")


class NotAuthenticatedException(UnauthorizedException):
    def __init__(self):
        super().__init__("Authentification requise")


class InvalidTokenException(UnauthorizedException):
    def __init__(self):
        super().__init__("Jeton invalide ou expiré")


class AccountNoLongerExistsException(UnauthorizedException):
    def __init__(self):
        super().__init__("Le compte n'existe plus")


class WrongRoleException(ForbiddenException):
    def __init__(self, message: str = "Accès réservé au gestionnaire"):
        super().__init__(message)


class NotYourRecordException(ForbiddenException):
    def __init__(self):
        super().__init__("Vous n'avez accès qu'à votre propre fiche")
