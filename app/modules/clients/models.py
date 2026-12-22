from typing import TYPE_CHECKING

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.modules.utilisateurs.models import Utilisateur


class ClientExpediteur(Base):
    __tablename__ = "client_expediteur"

    id: Mapped[int] = mapped_column(primary_key=True)
    nom: Mapped[str] = mapped_column(String(100))
    prenom: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(255), unique=True)
    telephone: Mapped[str] = mapped_column(String(30))
    adresse: Mapped[str] = mapped_column(String(255))

    # the login account of this client, if any (a relation: no column, no migration)
    compte: Mapped["Utilisateur | None"] = relationship(
        back_populates="client", uselist=False
    )
