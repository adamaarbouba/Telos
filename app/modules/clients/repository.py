from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.pagination import PageParams, paginate
from app.modules.clients.models import ClientExpediteur


class ClientRepository:
    """Database access only. No business rules and no commit here."""

    def __init__(self, db: Session):
        self.db = db

    def get(self, client_id: int) -> ClientExpediteur | None:
        return self.db.get(ClientExpediteur, client_id)

    def get_by_email(self, email: str) -> ClientExpediteur | None:
        return self.db.scalar(
            select(ClientExpediteur).where(ClientExpediteur.email == email)
        )

    def list(
        self, params: PageParams, q: str | None = None
    ) -> tuple[list[ClientExpediteur], int]:
        query = select(ClientExpediteur).order_by(ClientExpediteur.id)
        if q:
            columns = (ClientExpediteur.nom, ClientExpediteur.prenom, ClientExpediteur.email, ClientExpediteur.telephone)
            query = query.where(or_(*(c.icontains(q, autoescape=True) for c in columns)))
        return paginate(self.db, query, params)

    def add(self, client: ClientExpediteur) -> None:
        self.db.add(client)
        self.db.flush()

    def delete(self, client: ClientExpediteur) -> None:
        self.db.delete(client)
        self.db.flush()

    def commit(self) -> None:
        self.db.commit()
