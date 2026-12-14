from app.core.exceptions import ConflictException, NotFoundException


class ZoneNotFoundException(NotFoundException):
    def __init__(self, zone_id: int):
        super().__init__(f"Zone {zone_id} not found")


class CodePostalAlreadyUsedException(ConflictException):
    def __init__(self, code_postal: str):
        super().__init__(f"Postal code {code_postal} is already used")
