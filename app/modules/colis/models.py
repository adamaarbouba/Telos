from datetime import datetime
from decimal import Decimal

from sqlalchemy import DateTime, Enum, ForeignKey, Numeric, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.modules.colis.enums import Priorite, StatutColis


class Colis(Base):
    __tablename__ = "colis"

    id: Mapped[int] = mapped_column(primary_key=True)
    numero_suivi: Mapped[str] = mapped_column(String(20), unique=True)
    description: Mapped[str] = mapped_column(Text)
    poids: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    statut: Mapped[StatutColis] = mapped_column(
        Enum(StatutColis, name="statut_colis"), default=StatutColis.CREE
    )
    priorite: Mapped[Priorite] = mapped_column(
        Enum(Priorite, name="priorite"), default=Priorite.NORMALE
    )
    ville_destination: Mapped[str] = mapped_column(String(100))
    date_creation: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    chemin_preuve_livraison: Mapped[str | None] = mapped_column(String(255))
    id_client_expediteur: Mapped[int] = mapped_column(
        ForeignKey("client_expediteur.id", ondelete="RESTRICT")
    )
    id_destinataire: Mapped[int] = mapped_column(
        ForeignKey("destinataire.id", ondelete="RESTRICT")
    )
    id_zone: Mapped[int] = mapped_column(ForeignKey("zone.id", ondelete="RESTRICT"))
    id_livreur: Mapped[int | None] = mapped_column(
        ForeignKey("livreur.id", ondelete="RESTRICT")
    )
