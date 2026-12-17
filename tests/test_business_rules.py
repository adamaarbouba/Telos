"""The 403, 409 and 422 cases from the brief."""

import pytest

PDF = {"file": ("proof.pdf", b"%PDF-1.4 test", "application/pdf")}


@pytest.fixture
def colis_id(client, world, colis_body):
    response = client.post(f"/clients/{world['client']}/colis", json=colis_body)
    return response.json()["id"]


@pytest.fixture
def base(client, world, colis_id):
    """An assigned colis, seen from its livreur."""
    body = {"id_livreur": world["livreur"]}
    assert client.put(f"/colis/{colis_id}/livreur", json=body).status_code == 200
    return f"/livreurs/{world['livreur']}/colis/{colis_id}"


def advance(client, base, *statuses):
    for statut in statuses:
        response = client.patch(f"{base}/statut", json={"statut": statut})
        assert response.status_code == 200, response.text


# 403: the actor is not the assigned livreur


def test_unassigned_colis_cannot_be_collected(client, world, colis_id):
    path = f"/livreurs/{world['livreur']}/colis/{colis_id}/statut"
    assert client.patch(path, json={"statut": "COLLECTE"}).status_code == 403


def test_another_livreur_cannot_upload_a_proof(client, colis_id, base):
    path = f"/livreurs/999999/colis/{colis_id}/preuve"
    assert client.put(path, files=PDF).status_code == 403


# 409: the current state does not allow it


def test_linked_records_cannot_be_deleted(client, world, base):
    for path in ("zone", "livreur", "client", "destinataire"):
        response = client.delete(f"/{path}s/{world[path]}")
        assert response.status_code == 409, path


def test_duplicate_email_is_refused(client, world):
    body = client.get(f"/clients/{world['client']}").json()
    del body["id"]
    assert client.post("/clients", json=body).status_code == 409


def test_colis_is_locked_after_cree(client, colis_id, colis_body, base):
    advance(client, base, "COLLECTE")
    assert client.put(f"/colis/{colis_id}", json=colis_body).status_code == 409
    assert client.delete(f"/colis/{colis_id}").status_code == 409


def test_proof_is_refused_before_en_transit(client, base):
    assert client.put(f"{base}/preuve", files=PDF).status_code == 409


# 422: the request itself is not acceptable


@pytest.mark.parametrize("poids", ["-1", "0", "1.234"])
def test_bad_weight_is_refused(client, world, colis_body, poids):
    path = f"/clients/{world['client']}/colis"
    assert client.post(path, json=colis_body | {"poids": poids}).status_code == 422


def test_status_cannot_be_set_through_update(client, colis_id, colis_body):
    body = colis_body | {"statut": "LIVRE"}
    assert client.put(f"/colis/{colis_id}", json=body).status_code == 422


def test_livreur_from_another_zone_is_refused(client, colis_id, colis_body, world):
    other = client.post("/zones", json={"nom": "Nord", "code_postal": "10000"})
    body = colis_body | {"id_zone": other.json()["id"]}
    assert client.put(f"/colis/{colis_id}", json=body).status_code == 200

    body = {"id_livreur": world["livreur"]}
    assert client.put(f"/colis/{colis_id}/livreur", json=body).status_code == 422


def test_delivery_needs_a_proof(client, base):
    advance(client, base, "COLLECTE", "EN_STOCK", "EN_TRANSIT")
    response = client.patch(f"{base}/statut", json={"statut": "LIVRE"})
    assert response.status_code == 422


@pytest.mark.parametrize(
    "content", [b"just text", b"%PDF-" + b"0" * (5 * 1024 * 1024)]
)
def test_bad_proof_file_is_refused(client, base, content):
    advance(client, base, "COLLECTE", "EN_STOCK", "EN_TRANSIT")
    files = {"file": ("proof.pdf", content, "application/pdf")}
    assert client.put(f"{base}/preuve", files=files).status_code == 422


def test_unknown_sort_field_is_refused(client):
    assert client.get("/colis", params={"sort": "description"}).status_code == 422
