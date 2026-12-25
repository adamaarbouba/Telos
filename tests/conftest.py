import os
import tempfile
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from dotenv import dotenv_values
from sqlalchemy import create_engine, make_url, text

# Test settings come first: the app reads them when it is imported.
# Same database server, but another database: your own data is never touched.
TEST_DB = "telos_test"
real_url = make_url(os.environ.get("DATABASE_URL") or dotenv_values(".env")["DATABASE_URL"])
os.environ["DATABASE_URL"] = real_url.set(database=TEST_DB).render_as_string(hide_password=False)
os.environ["JWT_SECRET_KEY"] = "test-secret-key-at-least-32-characters-long"
os.environ["GROQ_API_KEY"] = "test-key"  # never a real key, the model is always faked
os.environ["UPLOAD_DIR"] = tempfile.mkdtemp()

from fastapi.testclient import TestClient  # noqa: E402

from app.core.database import Base, SessionLocal, engine  # noqa: E402
from app.core.security import hash_password  # noqa: E402
from app.core.storage import LocalFileStorage, get_file_storage  # noqa: E402
from app.core.exceptions import ServiceUnavailableException  # noqa: E402
from app.main import app  # noqa: E402
from app.modules.auth.dependencies import (  # noqa: E402
    get_client_proprietaire,
    get_livreur_proprietaire,
    get_utilisateur_connecte,
)
from app.modules.chatbot.limiter import questions_recentes  # noqa: E402
from app.modules.chatbot.client_ia import ClientIA, get_client_ia  # noqa: E402
from app.modules.utilisateurs.enums import RoleUtilisateur  # noqa: E402
from app.modules.utilisateurs.models import Utilisateur  # noqa: E402


@pytest.fixture(scope="session")
def database():
    """Create the empty test database once, then build its tables with the migrations."""
    admin = create_engine(real_url, isolation_level="AUTOCOMMIT")
    with admin.connect() as connection:
        query = text("SELECT 1 FROM pg_database WHERE datname = :name")
        if not connection.scalar(query, {"name": TEST_DB}):
            connection.execute(text(f"CREATE DATABASE {TEST_DB}"))
    admin.dispose()

    with engine.begin() as connection:  # start from nothing, whatever a past run left
        connection.execute(text("DROP SCHEMA public CASCADE"))
        connection.execute(text("CREATE SCHEMA public"))
    command.upgrade(Config(str(Path(__file__).parent.parent / "alembic.ini")), "head")
    yield
    engine.dispose()


@pytest.fixture
def db(database):
    """A session on the test database, which is emptied before each test."""
    tables = ", ".join(table.name for table in Base.metadata.sorted_tables)
    with engine.begin() as connection:
        connection.execute(text(f"TRUNCATE {tables} RESTART IDENTITY CASCADE"))
        connection.execute(text("ALTER SEQUENCE colis_numero_seq RESTART"))
    with SessionLocal() as session:
        yield session


@pytest.fixture
def client(db, tmp_path):
    """Part 1 tests: every guard is skipped (the login itself is tested apart)."""
    fake_user = lambda: Utilisateur(  # noqa: E731
        id=0, email="gestionnaire@test", role=RoleUtilisateur.GESTIONNAIRE
    )
    for guard in (get_utilisateur_connecte, get_livreur_proprietaire, get_client_proprietaire):
        app.dependency_overrides[guard] = fake_user
    app.dependency_overrides[get_file_storage] = lambda: LocalFileStorage(tmp_path)
    yield TestClient(app, raise_server_exceptions=False)
    app.dependency_overrides.clear()


class FauxClientIA(ClientIA):
    """A fake model: always the same sentence, remembers what it was sent, can fail."""

    def __init__(self):
        self.messages = None
        self.panne = False

    def envoyer(self, messages):
        self.messages = messages
        if self.panne:
            raise ServiceUnavailableException("Le chatbot est indisponible pour le moment")
        return "Réponse de test"


@pytest.fixture
def faux_ia():
    faux = FauxClientIA()
    app.dependency_overrides[get_client_ia] = lambda: faux
    yield faux
    app.dependency_overrides.pop(get_client_ia)


@pytest.fixture
def secure_client(db):
    """The real security: login, tokens and rights are all active."""
    questions_recentes.clear()  # the chatbot limit starts again for each test
    yield TestClient(app, raise_server_exceptions=False)
    app.dependency_overrides.clear()


@pytest.fixture
def creer_compte(db):
    def creer(email, role=RoleUtilisateur.GESTIONNAIRE, password="motdepasse1", **liens):
        db.add(
            Utilisateur(
                email=email, mot_de_passe_hash=hash_password(password), role=role, **liens
            )
        )
        db.commit()

    return creer


@pytest.fixture
def en_tete(secure_client):
    """Log in and return the Authorization header."""

    def connecter(email, password="motdepasse1"):
        response = secure_client.post(
            "/auth/login", data={"username": email, "password": password}
        )
        assert response.status_code == 200, response.text
        return {"Authorization": f"Bearer {response.json()['access_token']}"}

    return connecter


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
