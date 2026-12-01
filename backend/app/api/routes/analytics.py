
from typing import Any

from fastapi import (
    APIRouter,
    HTTPException,
    Depends,
    status
)

from backend.app.schemas.analytics import (
    AnalyticsTableResponse
)

from backend.app.services.analytics_service import (
    AnalyticsService,
    analytics_service
)

from backend.app.core.openapi_config import ERROR_RESPONSES


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"],
    responses={
        code: ERROR_RESPONSES[code]
        for code in [500, 503]
    }
)


def get_analytics_service() -> AnalyticsService:

    if not analytics_service.is_initialized:

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Analytics service is not ready"
        )

    return analytics_service


@router.get(
    "/metrics",
    summary="Get model evaluation metrics"
)
def get_metrics(
    service: AnalyticsService = Depends(
        get_analytics_service
    )
) -> dict[str, Any]:

    return service.get_metrics()


@router.get(
    "/metadata",
    summary="Get model metadata"
)
def get_metadata(
    service: AnalyticsService = Depends(
        get_analytics_service
    )
) -> dict[str, Any]:

    return service.get_metadata()


@router.get(
    "/schema",
    summary="Get model feature schema"
)
def get_feature_schema(
    service: AnalyticsService = Depends(
        get_analytics_service
    )
) -> dict[str, Any]:

    return service.get_feature_schema()


@router.get(
    "/feature-importance",
    response_model=AnalyticsTableResponse,
    summary="Get model feature importance"
)
def get_feature_importance(
    service: AnalyticsService = Depends(
        get_analytics_service
    )
) -> AnalyticsTableResponse:

    return service.get_feature_importance()


@router.get(
    "/shap-importance",
    response_model=AnalyticsTableResponse,
    summary="Get global SHAP feature importance"
)
def get_shap_importance(
    service: AnalyticsService = Depends(
        get_analytics_service
    )
) -> AnalyticsTableResponse:

    return service.get_shap_importance()


@router.get(
    "/importance-comparison",
    response_model=AnalyticsTableResponse,
    summary="Compare feature importance methods"
)
def get_importance_comparison(
    service: AnalyticsService = Depends(
        get_analytics_service
    )
) -> AnalyticsTableResponse:

    return service.get_importance_comparison()
