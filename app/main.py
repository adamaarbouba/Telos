import logging

from fastapi import FastAPI

from app.core.exception_handlers import register_exception_handlers
from app.modules.auth.router import router as auth_router
from app.modules.clients.router import router as clients_router
from app.modules.colis.router import router as colis_router
from app.modules.colis.router import suivi_router
from app.modules.destinataires.router import router as destinataires_router
from app.modules.livreurs.router import router as livreurs_router
from app.modules.zones.router import router as zones_router

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)

app = FastAPI(title="SDMS - Smart Delivery Management System")
register_exception_handlers(app)
app.include_router(auth_router)
app.include_router(zones_router)
app.include_router(livreurs_router)
app.include_router(clients_router)
app.include_router(destinataires_router)
app.include_router(colis_router)
app.include_router(suivi_router)
