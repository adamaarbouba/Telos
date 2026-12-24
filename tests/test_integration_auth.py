from app.modules.utilisateurs.enums import RoleUtilisateur


def test_login_gives_a_token(secure_client, creer_compte):
    creer_compte("chef@test.ma")

    response = secure_client.post(
        "/auth/login", data={"username": "chef@test.ma", "password": "motdepasse1"}
    )

    assert response.status_code == 200
    assert response.json()["access_token"]
    assert response.json()["token_type"] == "bearer"


def test_wrong_password_is_refused(secure_client, creer_compte):
    creer_compte("chef@test.ma")

    response = secure_client.post(
        "/auth/login", data={"username": "chef@test.ma", "password": "faux-mot-de-passe"}
    )

    assert response.status_code == 401


def test_management_route_needs_a_token(secure_client):
    assert secure_client.get("/livreurs").status_code == 401
