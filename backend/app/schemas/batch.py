
from pydantic import BaseModel, Field

from backend.app.schemas.prediction import PredictionResponse


class BatchPredictionItem(BaseModel):

    row_number: int

    customer_id: str | None = None

    prediction: PredictionResponse


class BatchValidationError(BaseModel):

    row_number: int

    customer_id: str | None = None

    errors: list[str]


class BatchSummary(BaseModel):

    total_customers: int = Field(ge=0)

    successful_predictions: int = Field(ge=0)

    failed_predictions: int = Field(ge=0)

    predicted_churn: int = Field(ge=0)

    predicted_no_churn: int = Field(ge=0)

    predicted_churn_rate: float = Field(
        ge=0,
        le=1
    )

    average_churn_probability: float = Field(
        ge=0,
        le=1
    )

    risk_distribution: dict[str, int]


class BatchPredictionResponse(BaseModel):

    filename: str

    summary: BatchSummary

    predictions: list[BatchPredictionItem]

    validation_errors: list[BatchValidationError]
