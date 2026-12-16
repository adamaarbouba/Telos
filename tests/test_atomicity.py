from sqlalchemy import func, select

from app.main import app
from app.modules.colis.models import Colis
from app.modules.historique.dependencies import get_historique_service


class FailingHistoriqueService:
    def record(self, *args, **kwargs):
        raise RuntimeError("history is broken")


def test_no_colis_is_saved_when_the_history_line_fails(client, db, world, colis_body):
    app.dependency_overrides[get_historique_service] = FailingHistoriqueService

    response = client.post(f"/clients/{world['client']}/colis", json=colis_body)

    assert response.status_code == 500
    assert db.scalar(select(func.count()).select_from(Colis)) == 0
