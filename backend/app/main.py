
import logging

from contextlib import asynccontextmanager

from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from backend.app.core.config import settings

from backend.app.core.model_loader import model_loader

from backend.app.core.logging_config import (
    configure_logging
)

from backend.app.core.exception_handlers import (
    register_exception_handlers
)

from backend.app.middleware.request_logging import (
    request_logging_middleware
)

from backend.app.services.explanation_service import (
    explanation_service
)

from backend.app.services.analytics_service import (
    analytics_service
)

from backend.app.api.routes import (
    health,
    prediction,
    analytics
)

from backend.app.core.openapi_config import (
    API_DESCRIPTION,
    API_TAGS
)

configure_logging()

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):

    logger.info("Starting application...")

    try:

        model_loader.load()

        explanation_service.initialize()

        analytics_service.initialize()

        logger.info(
            "Application initialization completed"
        )

        yield

    finally:

        logger.info(
            "Application shutting down..."
        )



app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,

    description=API_DESCRIPTION,

    openapi_tags=API_TAGS,

    debug=False,

    lifespan=lifespan,

    docs_url="/docs",

    redoc_url="/redoc",

    openapi_url="/openapi.json"
)



# Register global exception handlers
register_exception_handlers(app)


# Request logging middleware
app.middleware("http")(
    request_logging_middleware
)


# Register routers
app.include_router(
    health.router,
    prefix=settings.api_prefix
)

app.include_router(
    prediction.router,
    prefix=settings.api_prefix
)

app.include_router(
    analytics.router,
    prefix=settings.api_prefix
)


@app.get("/", tags=["Root"])
def root():

    return {
        "message": settings.app_name,
        "version": settings.app_version,
        "documentation": "/docs",
        "health": f"{settings.api_prefix}/health"
    }


# Wrap the entire application with CORS
app = CORSMiddleware(
    app=app,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
    expose_headers=[
        "X-Request-ID",
        "X-Process-Time-MS"
    ]
)
