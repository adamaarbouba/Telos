from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.modules.utilisateurs.models import Utilisateur


class Livreur(Base):
    __tablename__ = "livreur"

    id: Mapped[int] = mapped_column(primary_key=True)
    nom: Mapped[str] = mapped_column(String(100))
    prenom: Mapped[str] = mapped_column(String(100))
    telephone: Mapped[str] = mapped_column(String(30))
    vehicule: Mapped[str] = mapped_column(String(100))
    id_zone: Mapped[int] = mapped_column(ForeignKey("zone.id", ondelete="RESTRICT"))

    # the login account of this livreur, if any (a relation: no column, no migration)
    compte: Mapped["Utilisateur | None"] = relationship(
        back_populates="livreur", uselist=False
    )
