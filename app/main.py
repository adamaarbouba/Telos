import logging

from fastapi import Depends, FastAPI

from app.core.exception_handlers import register_exception_handlers
from app.modules.auth.dependencies import (
    get_client_proprietaire,
    get_gestionnaire,
    get_livreur_proprietaire,
)
from app.modules.auth.router import router as auth_router
from app.modules.clients.router import router as clients_router
from app.modules.colis.router import router as colis_router
from app.modules.colis.router_client import router as colis_client_router
from app.modules.colis.router_livreur import router as colis_livreur_router
from app.modules.colis.router_suivi import router as suivi_router
from app.modules.destinataires.router import router as destinataires_router
from app.modules.livreurs.router import router as livreurs_router
from app.modules.utilisateurs.router import router as utilisateurs_router
from app.modules.zones.router import router as zones_router

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)

app = FastAPI(title="SDMS - Smart Delivery Management System")
register_exception_handlers(app)

only_gestionnaire = [Depends(get_gestionnaire)]

# public: POST /auth/login and GET /suivi/{numero_suivi}
app.include_router(auth_router)
app.include_router(suivi_router)

app.include_router(zones_router)  # each route has its own guard
app.include_router(livreurs_router, dependencies=only_gestionnaire)
app.include_router(clients_router, dependencies=only_gestionnaire)
app.include_router(destinataires_router)  # each route has its own guard
app.include_router(colis_router, dependencies=only_gestionnaire)
app.include_router(utilisateurs_router, dependencies=only_gestionnaire)
app.include_router(colis_client_router, dependencies=[Depends(get_client_proprietaire)])
app.include_router(colis_livreur_router, dependencies=[Depends(get_livreur_proprietaire)])
