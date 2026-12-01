
import logging

from time import perf_counter

from uuid import uuid4

from fastapi import Request


logger = logging.getLogger(__name__)


async def request_logging_middleware(
    request: Request,
    call_next
):

    request_id = str(uuid4())

    request.state.request_id = request_id

    start_time = perf_counter()

    try:

        response = await call_next(request)

    except Exception:

        duration_ms = (
            perf_counter() - start_time
        ) * 1000

        logger.error(
            "Request failed | "
            "request_id=%s | "
            "method=%s | "
            "path=%s | "
            "status=500 | "
            "duration_ms=%.2f",
            request_id,
            request.method,
            request.url.path,
            duration_ms
        )

        raise

    duration_ms = (
        perf_counter() - start_time
    ) * 1000

    response.headers["X-Request-ID"] = (
        request_id
    )

    response.headers["X-Process-Time-MS"] = (
        f"{duration_ms:.2f}"
    )

    logger.info(
        "Request completed | "
        "request_id=%s | "
        "method=%s | "
        "path=%s | "
        "status=%s | "
        "duration_ms=%.2f",
        request_id,
        request.method,
        request.url.path,
        response.status_code,
        duration_ms
    )

    return response
