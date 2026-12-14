import logging

from fastapi import FastAPI

from app.core.exception_handlers import register_exception_handlers

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)

app = FastAPI(title="SDMS - Smart Delivery Management System")
register_exception_handlers(app)
