import pytest

from app.modules.colis.enums import StatutColis
from app.modules.colis.models import Colis

VALID = {
    (StatutColis.CREE, StatutColis.COLLECTE),
    (StatutColis.COLLECTE, StatutColis.EN_STOCK),
    (StatutColis.EN_STOCK, StatutColis.EN_TRANSIT),
    (StatutColis.EN_TRANSIT, StatutColis.LIVRE),
}


@pytest.mark.parametrize("target", StatutColis)
@pytest.mark.parametrize("current", StatutColis)
def test_only_the_next_status_is_accepted(
    client, db, world, colis_body, current, target
):
    colis_id = client.post(f"/clients/{world['client']}/colis", json=colis_body).json()[
        "id"
    ]
    colis = db.get(Colis, colis_id)
    colis.statut = current
    colis.id_livreur = world["livreur"]
    colis.chemin_preuve_livraison = "proof.pdf"  # so LIVRE is not blocked for that
    db.commit()

    response = client.patch(
        f"/livreurs/{world['livreur']}/colis/{colis_id}/statut",
        json={"statut": target},
    )

    assert response.status_code == (200 if (current, target) in VALID else 409)
