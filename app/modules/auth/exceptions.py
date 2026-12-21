from app.core.exceptions import UnauthorizedException


class InvalidCredentialsException(UnauthorizedException):
    def __init__(self):
        # same message for an unknown email and a wrong password,
        # so nobody can find out which emails have an account
        super().__init__("Email ou mot de passe incorrect")
