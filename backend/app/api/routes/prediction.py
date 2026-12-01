
import logging

from fastapi import APIRouter, UploadFile, File

from backend.app.core.config import settings

from backend.app.core.model_loader import model_loader

from backend.app.core.exceptions import (
    ServiceUnavailableError,
    InvalidInputError,
    PredictionError,
    FileTooLargeError
)

from backend.app.schemas.customer import CustomerInput

from backend.app.schemas.prediction import PredictionResponse

from backend.app.schemas.explanation import ExplanationResponse

from backend.app.schemas.batch import BatchPredictionResponse

from backend.app.services.prediction_service import (
    prediction_service
)

from backend.app.services.explanation_service import (
    explanation_service
)

from backend.app.services.batch_service import (
    BatchInputError,
    batch_service
)

from backend.app.core.openapi_config import (
    ERROR_RESPONSES
)

logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/predict",
    tags=["Prediction"]
)


@router.post(
    "",
    response_model=PredictionResponse,
    summary="Predict customer churn",
    description="Predict customer churn using XGBoost.",
    responses={
        code: ERROR_RESPONSES[code]
        for code in [422, 500, 503]
    }
)
def predict_customer(
    customer: CustomerInput
) -> PredictionResponse:

    if not model_loader.is_loaded:

        raise ServiceUnavailableError(
            "Prediction model is not ready"
        )

    try:

        return prediction_service.predict(customer)

    except Exception as exc:

        logger.exception(
            "Customer prediction failed"
        )

        raise PredictionError() from exc


@router.post(
    "/explain",
    response_model=ExplanationResponse,
    summary="Explain customer churn prediction",
    description="Generate individual SHAP feature contributions.",
    responses={
        code: ERROR_RESPONSES[code]
        for code in [422, 500, 503]
    }
)

def explain_customer(
    customer: CustomerInput
) -> ExplanationResponse:

    if (
        not model_loader.is_loaded
        or not explanation_service.is_initialized
    ):

        raise ServiceUnavailableError(
            "Explanation service is not ready"
        )

    try:

        return explanation_service.explain(customer)

    except Exception as exc:

        logger.exception(
            "Customer explanation failed"
        )

        raise PredictionError(
            "Unable to generate explanation"
        ) from exc


@router.post(
    "/batch",
    response_model=BatchPredictionResponse,
    summary="Predict customer churn in bulk",
    description="Upload a CSV file for bulk customer churn prediction.",
    responses={
        code: ERROR_RESPONSES[code]
        for code in [400, 413, 422, 500, 503]
    }
)

def predict_batch(
    file: UploadFile = File(...)
) -> BatchPredictionResponse:

    try:

        if not model_loader.is_loaded:

            raise ServiceUnavailableError(
                "Prediction model is not ready"
            )

        filename = file.filename or ""

        if not filename.lower().endswith(".csv"):

            raise InvalidInputError(
                "Only CSV files are supported"
            )

        max_bytes = (
            settings.max_upload_size_mb
            * 1024
            * 1024
        )

        file_content = file.file.read(
            max_bytes + 1
        )

        if len(file_content) > max_bytes:

            raise FileTooLargeError(
                f"File exceeds "
                f"{settings.max_upload_size_mb} MB limit"
            )

        return batch_service.predict_batch(
            file_content=file_content,
            filename=filename
        )

    except BatchInputError as exc:

        raise InvalidInputError(
            str(exc)
        ) from exc

    finally:

        file.file.close()
