
from typing import Literal

from pydantic import BaseModel, Field, ConfigDict


class PredictionResponse(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        allow_inf_nan=False
    )

    churn_probability: float = Field(
        ge=0,
        le=1,
        description="Predicted probability of customer churn"
    )

    classification_threshold: float = Field(
        gt=0,
        lt=1
    )

    prediction: Literal[0, 1]

    prediction_label: Literal[
        "Churn",
        "No Churn"
    ]

    risk_level: Literal[
        "Low",
        "Medium",
        "High",
        "Very High"
    ]

    model_name: str

    model_version: str
