import os

import pytest

os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-at-least-32-characters-long")  # before the app is imported
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session

from app.core.database import Base, get_db, url
from app.modules.auth.dependencies import (
    get_client_proprietaire,
    get_livreur_proprietaire,
    get_utilisateur_connecte,
)
from app.modules.utilisateurs.enums import RoleUtilisateur
from app.modules.utilisateurs.models import Utilisateur
from app.core.storage import LocalFileStorage, get_file_storage
from app.main import app  # also registers every model on Base
from app.modules.colis.repository import numero_seq

TEST_DB = "sdms_test"


@pytest.fixture(scope="session")
def engine():
    """Create the test database (same PostgreSQL container) and its tables."""
    admin = create_engine(url, isolation_level="AUTOCOMMIT")
    with admin.connect() as connection:
        query = text("SELECT 1 FROM pg_database WHERE datname = :name")
        if not connection.scalar(query, {"name": TEST_DB}):
            connection.execute(text(f"CREATE DATABASE {TEST_DB}"))
    admin.dispose()

    test_engine = create_engine(url.set(database=TEST_DB))
    Base.metadata.drop_all(test_engine)
    Base.metadata.create_all(test_engine)
    with test_engine.begin() as connection:
        numero_seq.create(connection, checkfirst=True)
    yield test_engine
    test_engine.dispose()


@pytest.fixture
def connection(engine):
    """One transaction per test, rolled back at the end: tests leave nothing."""
    with engine.connect() as connection:
        transaction = connection.begin()
        yield connection
        transaction.rollback()


def new_session(connection) -> Session:
    # a commit inside the app only releases a savepoint of the test transaction
    return Session(bind=connection, join_transaction_mode="create_savepoint")


@pytest.fixture
def db(connection):
    with new_session(connection) as session:
        yield session


@pytest.fixture
def client(connection, tmp_path):
    def get_test_db():
        with new_session(connection) as session:
            yield session

    app.dependency_overrides[get_db] = get_test_db
    # the Part 1 tests skip every guard; the login itself is tested apart
    fake_user = lambda: Utilisateur(  # noqa: E731
        id=0, email="gestionnaire@test", role=RoleUtilisateur.GESTIONNAIRE
    )
    for guard in (get_utilisateur_connecte, get_livreur_proprietaire, get_client_proprietaire):
        app.dependency_overrides[guard] = fake_user
    app.dependency_overrides[get_file_storage] = lambda: LocalFileStorage(tmp_path)
    yield TestClient(app, raise_server_exceptions=False)
    app.dependency_overrides.clear()


@pytest.fixture
def world(client):
    """A zone, a livreur, a client and a destinataire, ready to make a colis."""
    person = {"nom": "Alami", "prenom": "Sara", "telephone": "0600000000"}
    contact = person | {"email": "sara@example.com", "adresse": "1 rue A"}

    def create(path, body):
        response = client.post(path, json=body)
        assert response.status_code == 201, response.text
        return response.json()["id"]

    zone_id = create("/zones", {"nom": "Centre", "code_postal": "46000"})
    return {
        "zone": zone_id,
        "livreur": create(
            "/livreurs", person | {"vehicule": "Moto", "id_zone": zone_id}
        ),
        "client": create("/clients", contact),
        "destinataire": create("/destinataires", contact),
    }


@pytest.fixture
def colis_body(world):
    return {
        "description": "Books",
        "poids": "2.50",
        "ville_destination": "Safi",
        "id_destinataire": world["destinataire"],
        "id_zone": world["zone"],
    }
