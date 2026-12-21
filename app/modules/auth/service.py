from abc import ABC, abstractmethod

from app.modules.utilisateurs.schemas import TokenResponse


class AuthService(ABC):
    """The contract: how a user logs in."""

    @abstractmethod
    def login(self, email: str, password: str) -> TokenResponse: ...
