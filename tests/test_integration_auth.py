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


def test_client_cannot_use_a_management_route(secure_client, creer_compte, en_tete, db):
    creer_compte("chef@test.ma")
    chef = en_tete("chef@test.ma")
    sara = secure_client.post(
        "/clients",
        headers=chef,
        json={"nom": "A", "prenom": "B", "telephone": "0600000000", "email": "a@b.ma", "adresse": "1 rue"},
    ).json()
    creer_compte("sara@test.ma", RoleUtilisateur.CLIENT, id_client_expediteur=sara["id"])

    response = secure_client.get("/livreurs", headers=en_tete("sara@test.ma"))

    assert response.status_code == 403


def test_livreur_only_reaches_their_own_route(secure_client, creer_compte, en_tete):
    creer_compte("chef@test.ma")
    chef = en_tete("chef@test.ma")
    zone = secure_client.post(
        "/zones", headers=chef, json={"nom": "Centre", "code_postal": "46000"}
    ).json()
    ids = []
    for email in ("a@x.ma", "b@x.ma"):
        livreur = secure_client.post(
            "/livreurs",
            headers=chef,
            json={"nom": "N", "prenom": "P", "telephone": "0600000000", "vehicule": "Moto", "id_zone": zone["id"]},
        ).json()
        creer_compte(email, RoleUtilisateur.LIVREUR, id_livreur=livreur["id"])
        ids.append(livreur["id"])
    premier = en_tete("a@x.ma")

    assert secure_client.get(f"/livreurs/{ids[0]}/colis", headers=premier).status_code == 200
    assert secure_client.get(f"/livreurs/{ids[1]}/colis", headers=premier).status_code == 403


def test_chatbot_failure_gives_503(secure_client, faux_ia):
    faux_ia.panne = True

    response = secure_client.post("/chatbot/messages", json={"question": "Que veut dire EN_STOCK ?"})

    assert response.status_code == 503


def test_chatbot_answers_without_a_token(secure_client, faux_ia):
    response = secure_client.post("/chatbot/messages", json={"question": "Que veut dire EN_STOCK ?"})

    assert response.status_code == 200
    assert response.json()["reponse"] == "Réponse de test"


def test_gestionnaire_reads_the_chatbot_log(secure_client, faux_ia, creer_compte, en_tete):
    creer_compte("chef@test.ma")
    secure_client.post("/chatbot/messages", json={"question": "Que veut dire EN_STOCK ?"})

    page = secure_client.get("/chatbot/echanges", headers=en_tete("chef@test.ma")).json()

    assert page["total"] == 1
    assert page["items"][0]["question"] == "Que veut dire EN_STOCK ?"
    assert page["items"][0]["reponse"] == "Réponse de test"


def test_chatbot_log_is_private_and_skips_failures(secure_client, faux_ia, creer_compte, en_tete):
    creer_compte("chef@test.ma")
    faux_ia.panne = True
    secure_client.post("/chatbot/messages", json={"question": "Que veut dire EN_STOCK ?"})

    assert secure_client.get("/chatbot/echanges").status_code == 401
    page = secure_client.get("/chatbot/echanges", headers=en_tete("chef@test.ma")).json()
    assert page["total"] == 0


def test_eleventh_question_in_a_minute_gives_429(secure_client, faux_ia):
    question = {"question": "Que veut dire EN_STOCK ?"}

    codes = [secure_client.post("/chatbot/messages", json=question).status_code for _ in range(11)]

    assert codes == [200] * 10 + [429]
