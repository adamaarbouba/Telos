from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.modules.colis.enums import StatutColis


class HistoriqueLivraison(Base):
    __tablename__ = "historique_livraison"

    id: Mapped[int] = mapped_column(primary_key=True)
    # history is deleted together with its colis
    id_colis: Mapped[int] = mapped_column(ForeignKey("colis.id", ondelete="CASCADE"))
    statut: Mapped[StatutColis] = mapped_column(Enum(StatutColis, name="statut_colis"))
    date_changement: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    commentaire: Mapped[str | None] = mapped_column(Text)
