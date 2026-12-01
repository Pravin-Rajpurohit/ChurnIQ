
from typing import Literal, Any

from pydantic import BaseModel, Field, ConfigDict

from backend.app.schemas.prediction import PredictionResponse


class FeatureContribution(BaseModel):

    model_config = ConfigDict(
        allow_inf_nan=False
    )

    feature: str

    feature_value: Any

    shap_value: float

    absolute_impact: float = Field(ge=0)

    impact_direction: Literal[
        "Increases Risk",
        "Decreases Risk",
        "Neutral"
    ]


class ExplanationResponse(BaseModel):

    model_config = ConfigDict(
        allow_inf_nan=False
    )

    prediction: PredictionResponse

    base_value: float

    model_output: float

    reconstructed_probability: float = Field(
        ge=0,
        le=1
    )

    explanation_unit: Literal["log_odds"] = "log_odds"

    feature_contributions: list[FeatureContribution]
