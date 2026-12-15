from sqlalchemy import Sequence
from sqlalchemy.orm import Session

from app.modules.colis.models import Colis

# Counter that lives in PostgreSQL: two parcels can never get the same number,
# even when created at the same moment.
numero_seq = Sequence("colis_numero_seq")


class ColisRepository:
    """Database access only. No business rules and no commit here."""

    def __init__(self, db: Session):
        self.db = db

    def next_numero(self) -> int:
        return self.db.scalar(numero_seq.next_value())

    def get(self, colis_id: int) -> Colis | None:
        return self.db.get(Colis, colis_id)

    def add(self, colis: Colis) -> None:
        self.db.add(colis)
        self.db.flush()
        self.db.refresh(colis)  # load values chosen by the database (date_creation)

    def commit(self) -> None:
        self.db.commit()
