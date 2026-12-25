class SDMSException(Exception):
    status_code = 400

    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


class NotFoundException(SDMSException):
    status_code = 404


class ConflictException(SDMSException):
    status_code = 409


class ForbiddenException(SDMSException):
    status_code = 403


class UnprocessableException(SDMSException):
    status_code = 422


class UnauthorizedException(SDMSException):
    """401: we do not know who you are (wrong login, missing or bad token)."""

    status_code = 401


class ServiceUnavailableException(SDMSException):
    """503: an outside service (the AI model) does not work right now."""

    status_code = 503


class TooManyRequestsException(SDMSException):
    """429: too many questions in a short time."""

    status_code = 429
