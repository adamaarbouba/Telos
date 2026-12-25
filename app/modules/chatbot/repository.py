from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.pagination import PageParams, paginate
from app.modules.chatbot.models import EchangeChatbot


class EchangeChatbotRepository:
    """Database access only."""

    def __init__(self, db: Session):
        self.db = db

    def add(self, echange: EchangeChatbot) -> None:
        self.db.add(echange)
        self.db.flush()

    def list(self, params: PageParams) -> tuple[list[EchangeChatbot], int]:
        query = select(EchangeChatbot).order_by(EchangeChatbot.id.desc())
        return paginate(self.db, query, params)

    def commit(self) -> None:
        self.db.commit()
