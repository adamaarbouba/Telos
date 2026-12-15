"""Small contracts that let a service ask "is this used?" without importing
another module's service. Each one is implemented by the module that owns the data."""

from abc import ABC, abstractmethod


class ColisUsageChecker(ABC):
    """Answers questions about colis. Implemented in the colis module."""

    @abstractmethod
    def exists_for_zone(self, zone_id: int) -> bool: ...

    @abstractmethod
    def exists_for_client(self, client_id: int) -> bool: ...

    @abstractmethod
    def exists_for_destinataire(self, destinataire_id: int) -> bool: ...

    @abstractmethod
    def exists_for_livreur(self, livreur_id: int) -> bool: ...

    @abstractmethod
    def has_undelivered_for_livreur(self, livreur_id: int) -> bool: ...


class LivreurUsageChecker(ABC):
    """Answers questions about livreurs. Implemented in the livreurs module."""

    @abstractmethod
    def exists_for_zone(self, zone_id: int) -> bool: ...
