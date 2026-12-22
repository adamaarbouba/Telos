from app.core.exceptions import ConflictException, NotFoundException


class ClientNotFoundException(NotFoundException):
    def __init__(self, client_id: int):
        super().__init__(f"Client {client_id} not found")


class EmailAlreadyUsedException(ConflictException):
    def __init__(self, email: str):
        super().__init__(f"Email {email} is already used")


class ClientInUseException(ConflictException):
    def __init__(self, client_id: int):
        super().__init__(f"Client {client_id} cannot be deleted: linked to a colis")


class ClientHasAccountException(ConflictException):
    def __init__(self, client_id: int):
        super().__init__(
            f"Client {client_id} cannot be deleted: delete its account first"
        )
