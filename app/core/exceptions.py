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
