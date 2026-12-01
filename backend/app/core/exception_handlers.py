
import logging

from fastapi import FastAPI, Request

from fastapi.exceptions import (
    RequestValidationError
)

from fastapi.responses import JSONResponse

from starlette.exceptions import (
    HTTPException as StarletteHTTPException
)

from backend.app.core.exceptions import AppException

from backend.app.schemas.error import (
    ErrorResponse,
    ErrorDetail
)


logger = logging.getLogger(__name__)


def get_request_id(request: Request):

    return getattr(
        request.state,
        "request_id",
        None
    )


def build_error_response(
    request: Request,
    status_code: int,
    error_code: str,
    message: str,
    details: list[ErrorDetail] | None = None,
    headers: dict | None = None
):

    request_id = get_request_id(request)

    response = ErrorResponse(
        error_code=error_code,
        message=message,
        request_id=request_id,
        details=details
    )

    response_headers = dict(headers or {})

    if request_id:
        response_headers["X-Request-ID"] = request_id

    return JSONResponse(
        status_code=status_code,
        content=response.model_dump(mode="json"),
        headers=response_headers
    )


async def app_exception_handler(
    request: Request,
    exc: AppException
):

    log_level = (
        logging.ERROR
        if exc.status_code >= 500
        else logging.WARNING
    )

    logger.log(
        log_level,
        "Application error | request_id=%s | code=%s",
        get_request_id(request),
        exc.error_code
    )

    return build_error_response(
        request=request,
        status_code=exc.status_code,
        error_code=exc.error_code,
        message=exc.message
    )


async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError
):

    details = []

    for error in exc.errors():

        field = ".".join(
            str(item)
            for item in error["loc"]
        )

        details.append(
            ErrorDetail(
                field=field,
                message=error["msg"],
                type=error["type"]
            )
        )

    return build_error_response(
        request=request,
        status_code=422,
        error_code="VALIDATION_ERROR",
        message="Request validation failed",
        details=details
    )


async def http_exception_handler(
    request: Request,
    exc: StarletteHTTPException
):

    error_codes = {
        400: "BAD_REQUEST",
        401: "UNAUTHORIZED",
        403: "FORBIDDEN",
        404: "NOT_FOUND",
        405: "METHOD_NOT_ALLOWED",
        413: "FILE_TOO_LARGE",
        503: "SERVICE_UNAVAILABLE"
    }

    message = (
        exc.detail
        if isinstance(exc.detail, str)
        else "Request could not be completed"
    )

    if exc.status_code == 500:
        message = "An internal server error occurred"

    return build_error_response(
        request=request,
        status_code=exc.status_code,
        error_code=error_codes.get(
            exc.status_code,
            "HTTP_ERROR"
        ),
        message=message,
        headers=exc.headers
    )


async def unexpected_exception_handler(
    request: Request,
    exc: Exception
):

    logger.error(
        "Unexpected error | request_id=%s",
        get_request_id(request),
        exc_info=(
            type(exc),
            exc,
            exc.__traceback__
        )
    )

    return build_error_response(
        request=request,
        status_code=500,
        error_code="INTERNAL_SERVER_ERROR",
        message="An unexpected server error occurred"
    )


def register_exception_handlers(app: FastAPI):

    app.add_exception_handler(
        AppException,
        app_exception_handler
    )

    app.add_exception_handler(
        RequestValidationError,
        validation_exception_handler
    )

    app.add_exception_handler(
        StarletteHTTPException,
        http_exception_handler
    )

    app.add_exception_handler(
        Exception,
        unexpected_exception_handler
    )
