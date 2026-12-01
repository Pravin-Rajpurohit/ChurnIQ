
import logging

import numpy as np
import pandas as pd

from backend.app.core.model_loader import (
    ModelLoader,
    model_loader
)

from backend.app.schemas.customer import CustomerInput
from backend.app.schemas.prediction import PredictionResponse


logger = logging.getLogger(__name__)


class PredictionService:

    def __init__(self, loader: ModelLoader):

        self.loader = loader

    @staticmethod
    def _get_risk_level(
        probability: float,
        threshold: float
    ) -> str:

        if probability < threshold / 2:
            return "Low"

        elif probability < threshold:
            return "Medium"

        elif probability < (1 + threshold) / 2:
            return "High"

        return "Very High"

    def _prepare_input(
        self,
        customer: CustomerInput
    ) -> pd.DataFrame:

        # Convert Pydantic object into dictionary
        customer_data = customer.model_dump()

        required_features = self.loader.required_features

        # Verify schema compatibility
        missing_features = (
            set(required_features) - set(customer_data)
        )

        unexpected_features = (
            set(customer_data) - set(required_features)
        )

        if missing_features or unexpected_features:

            raise ValueError(
                f"Feature mismatch. "
                f"Missing: {missing_features}, "
                f"Unexpected: {unexpected_features}"
            )

        # Convert into DataFrame with correct feature order
        input_df = pd.DataFrame(
            [customer_data],
            columns=required_features
        )

        return input_df

    def predict(
        self,
        customer: CustomerInput
    ) -> PredictionResponse:

        # Retrieve the initialized model
        model = self.loader.get_model()

        # Prepare customer input
        input_df = self._prepare_input(customer)

        # Generate churn probability
        probability = float(
            model.predict_proba(input_df)[0, 1]
        )

        # Validate model output
        if (
            not np.isfinite(probability)
            or not 0 <= probability <= 1
        ):
            raise ValueError(
                "Model returned an invalid probability"
            )

        # Retrieve optimized classification threshold
        threshold = self.loader.threshold

        # Apply custom classification threshold
        prediction = int(probability >= threshold)

        prediction_label = (
            "Churn" if prediction == 1 else "No Churn"
        )

        risk_level = self._get_risk_level(
            probability,
            threshold
        )

        # Construct structured response
        response = PredictionResponse(
            churn_probability=probability,
            classification_threshold=threshold,
            prediction=prediction,
            prediction_label=prediction_label,
            risk_level=risk_level,
            model_name=self.loader.metadata["model_name"],
            model_version=self.loader.metadata["model_version"]
        )

        logger.debug("Customer prediction completed")

        return response


# Shared prediction service instance
prediction_service = PredictionService(model_loader)
