import logging
from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from app.core.exceptions import SDMSException

logger = logging.getLogger(__name__)


def error_response(request: Request, status: int, message: str) -> JSONResponse:
    """The one error format used by the whole API."""
    headers = {"WWW-Authenticate": "Bearer"} if status == 401 else None
    return JSONResponse(
        headers=headers,
        status_code=status,
        content={
            "status": status,
            "error": HTTPStatus(status).phrase,
            "message": message,
            "path": request.url.path,
        },
    )


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(SDMSException)
    def sdms_error(request: Request, exc: SDMSException):
        return error_response(request, exc.status_code, exc.message)

    @app.exception_handler(RequestValidationError)
    def validation_error(request: Request, exc: RequestValidationError):
        message = "; ".join(
            f"{'.'.join(str(part) for part in e['loc'])}: {e['msg']}"
            for e in exc.errors()
        )
        return error_response(request, 422, message)

    # Unknown route, wrong method, etc.
    @app.exception_handler(HTTPException)
    def http_error(request: Request, exc: HTTPException):
        return error_response(request, exc.status_code, str(exc.detail))

    @app.exception_handler(Exception)
    def unexpected_error(request: Request, exc: Exception):
        logger.error("Unexpected error on %s", request.url.path, exc_info=exc)
        return error_response(request, 500, "Internal server error")
