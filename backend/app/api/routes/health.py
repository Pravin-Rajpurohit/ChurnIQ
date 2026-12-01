
from fastapi import APIRouter, HTTPException, status

from backend.app.core.config import settings
from backend.app.core.model_loader import model_loader

from backend.app.services.explanation_service import (
    explanation_service
)

from backend.app.services.analytics_service import (
    analytics_service
)

from backend.app.core.openapi_config import ERROR_RESPONSES


router = APIRouter(
    prefix="/health",
    tags=["Health"]
)


@router.get("")
def health_check():

    return {
        "status": "healthy",
        "application": settings.app_name,
        "version": settings.app_version,
        "environment": settings.environment
    }



@router.get(
    "/ready",
    summary="Check application readiness",
    responses={
        code: ERROR_RESPONSES[code]
        for code in [500, 503]
    }
)
def readiness_check():

    model_ready = model_loader.is_loaded

    explanation_ready = (
        explanation_service.is_initialized
    )

    analytics_ready = (
        analytics_service.is_initialized
    )

    if not all([
        model_ready,
        explanation_ready,
        analytics_ready
    ]):

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "status": "not_ready",
                "model_loaded": model_ready,
                "explanation_initialized": explanation_ready,
                "analytics_initialized": analytics_ready
            }
        )

    return {
        "status": "ready",
        "model_loaded": model_ready,
        "explanation_initialized": explanation_ready,
        "analytics_initialized": analytics_ready,
        "model_name": model_loader.metadata["model_name"],
        "model_version": model_loader.metadata["model_version"],
        "classification_threshold": model_loader.threshold
    }

