from alembic import context

from app.core.database import Base, engine
from app.modules.zones import models  # noqa: F401  (registers the zone table)
from app.modules.livreurs import models as livreur_models  # noqa: F401
from app.modules.clients import models as client_models  # noqa: F401
from app.modules.destinataires import models as destinataire_models  # noqa: F401
from app.modules.colis import models as colis_models  # noqa: F401
from app.modules.historique import models as historique_models  # noqa: F401
from app.modules.utilisateurs import models as utilisateur_models  # noqa: F401
from app.modules.chatbot import models as chatbot_models  # noqa: F401

with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
