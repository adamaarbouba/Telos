from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, Enum, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.modules.utilisateurs.enums import RoleUtilisateur

if TYPE_CHECKING:
    from app.modules.clients.models import ClientExpediteur
    from app.modules.livreurs.models import Livreur


class Utilisateur(Base):
    """A login account. Separate from the livreur / client record it may point to."""

    __tablename__ = "utilisateurs"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True)  # always lowercase
    mot_de_passe_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[RoleUtilisateur] = mapped_column(
        Enum(RoleUtilisateur, name="role_utilisateur")
    )
    date_creation: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    # a LIVREUR account fills id_livreur, a CLIENT account fills id_client_expediteur,
    # a GESTIONNAIRE account fills neither; one record can have only one account
    id_livreur: Mapped[int | None] = mapped_column(
        ForeignKey("livreur.id", ondelete="RESTRICT"), unique=True
    )
    id_client_expediteur: Mapped[int | None] = mapped_column(
        ForeignKey("client_expediteur.id", ondelete="RESTRICT"), unique=True
    )

    livreur: Mapped["Livreur | None"] = relationship(back_populates="compte")
    client: Mapped["ClientExpediteur | None"] = relationship(back_populates="compte")
