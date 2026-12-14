from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.pagination import PageParams, paginate
from app.modules.zones.models import Zone


class ZoneRepository:
    """Database access only. No business rules and no commit here."""

    def __init__(self, db: Session):
        self.db = db

    def get(self, zone_id: int) -> Zone | None:
        return self.db.get(Zone, zone_id)

    def get_by_code_postal(self, code_postal: str) -> Zone | None:
        return self.db.scalar(select(Zone).where(Zone.code_postal == code_postal))

    def list(self, params: PageParams) -> tuple[list[Zone], int]:
        return paginate(self.db, select(Zone).order_by(Zone.id), params)

    def add(self, zone: Zone) -> None:
        self.db.add(zone)
        self.db.flush()

    def delete(self, zone: Zone) -> None:
        self.db.delete(zone)
        self.db.flush()

    def commit(self) -> None:
        self.db.commit()
