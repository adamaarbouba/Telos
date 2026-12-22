import logging

from fastapi import Depends, FastAPI

from app.core.exception_handlers import register_exception_handlers
from app.modules.auth.dependencies import get_gestionnaire, get_utilisateur_connecte
from app.modules.auth.router import router as auth_router
from app.modules.clients.router import router as clients_router
from app.modules.colis.router import router as colis_router
from app.modules.colis.router_client import router as colis_client_router
from app.modules.colis.router_livreur import router as colis_livreur_router
from app.modules.colis.router_suivi import router as suivi_router
from app.modules.destinataires.router import router as destinataires_router
from app.modules.livreurs.router import router as livreurs_router
from app.modules.zones.router import router as zones_router

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)

app = FastAPI(title="SDMS - Smart Delivery Management System")
register_exception_handlers(app)

only_gestionnaire = [Depends(get_gestionnaire)]
any_account = [Depends(get_utilisateur_connecte)]  # tightened per route in US-033

# public: POST /auth/login and GET /suivi/{numero_suivi}
app.include_router(auth_router)
app.include_router(suivi_router)

app.include_router(zones_router, dependencies=only_gestionnaire)
app.include_router(livreurs_router, dependencies=only_gestionnaire)
app.include_router(clients_router, dependencies=only_gestionnaire)
app.include_router(destinataires_router, dependencies=only_gestionnaire)
app.include_router(colis_router, dependencies=only_gestionnaire)
app.include_router(colis_client_router, dependencies=any_account)
app.include_router(colis_livreur_router, dependencies=any_account)
