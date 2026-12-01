
import logging

import numpy as np
import pandas as pd
import shap

from scipy import sparse
from scipy.special import expit

from backend.app.core.model_loader import (
    ModelLoader,
    model_loader
)

from backend.app.schemas.customer import CustomerInput

from backend.app.schemas.explanation import (
    FeatureContribution,
    ExplanationResponse
)

from backend.app.services.prediction_service import (
    PredictionService,
    prediction_service
)


logger = logging.getLogger(__name__)


class ExplanationService:

    def __init__(
        self,
        loader: ModelLoader,
        predictor: PredictionService
    ):

        self.loader = loader
        self.predictor = predictor

        self.preprocessor = None
        self.classifier = None
        self.explainer = None

        self.feature_names = []
        self.feature_mapping = {}

        self.is_initialized = False

    def initialize(self) -> None:

        if self.is_initialized:
            return

        model = self.loader.get_model()

        # Separate preprocessing and classifier
        self.preprocessor = model[:-1]
        self.classifier = model.steps[-1][1]

        # Retrieve transformed feature names
        self.feature_names = (
            self.preprocessor
            .get_feature_names_out()
            .tolist()
        )

        self.feature_mapping = (
            self._build_feature_mapping()
        )

        # Initialize SHAP explainer
        self.explainer = shap.TreeExplainer(
            self.classifier,
            model_output="raw"
        )

        self.is_initialized = True

        logger.info(
            "SHAP explanation service initialized"
        )

    def _build_feature_mapping(self) -> dict:

        mapping = {}

        original_features = sorted(
            self.loader.required_features,
            key=len,
            reverse=True
        )

        for transformed_feature in self.feature_names:

            clean_name = transformed_feature.split(
                "__", 1
            )[-1]

            matched_feature = None

            for original_feature in original_features:

                if (
                    clean_name == original_feature
                    or clean_name.startswith(
                        original_feature + "_"
                    )
                ):

                    matched_feature = original_feature
                    break

            if matched_feature is None:

                raise ValueError(
                    f"Cannot map feature: "
                    f"{transformed_feature}"
                )

            mapping[transformed_feature] = (
                matched_feature
            )

        return mapping

    @staticmethod
    def _get_impact_direction(
        shap_value: float
    ) -> str:

        if shap_value > 1e-10:
            return "Increases Risk"

        if shap_value < -1e-10:
            return "Decreases Risk"

        return "Neutral"

    def explain(
        self,
        customer: CustomerInput
    ) -> ExplanationResponse:

        if not self.is_initialized:

            raise RuntimeError(
                "Explanation service is not initialized"
            )

        # Generate prediction
        prediction = self.predictor.predict(customer)

        customer_data = customer.model_dump()

        # Prepare input
        input_df = pd.DataFrame(
            [customer_data],
            columns=self.loader.required_features
        )

        # Apply trained preprocessing
        transformed_data = (
            self.preprocessor.transform(input_df)
        )

        if sparse.issparse(transformed_data):

            transformed_data = (
                transformed_data.toarray()
            )

        transformed_df = pd.DataFrame(
            transformed_data,
            columns=self.feature_names
        )

        # Calculate SHAP values
        explanation = self.explainer(transformed_df)

        shap_values = np.asarray(
            explanation.values[0],
            dtype=float
        )

        base_value = float(
            np.asarray(
                explanation.base_values
            ).reshape(-1)[0]
        )

        if shap_values.shape != (
            len(self.feature_names),
        ):

            raise ValueError(
                "Unexpected SHAP output shape"
            )

        # Reconstruct model output
        model_output = float(
            base_value + shap_values.sum()
        )

        reconstructed_probability = float(
            expit(model_output)
        )

        # Verify SHAP consistency
        if not np.isclose(
            reconstructed_probability,
            prediction.churn_probability,
            rtol=1e-5,
            atol=1e-6
        ):

            raise ValueError(
                "SHAP probability reconstruction failed"
            )

        # Initialize original feature contributions
        aggregated_values = {
            feature: 0.0
            for feature in self.loader.required_features
        }

        # Aggregate one-hot encoded features
        for feature, shap_value in zip(
            self.feature_names,
            shap_values
        ):

            original_feature = (
                self.feature_mapping[feature]
            )

            aggregated_values[original_feature] += (
                float(shap_value)
            )

        contributions = []

        for feature, shap_value in (
            aggregated_values.items()
        ):

            contribution = FeatureContribution(
                feature=feature,
                feature_value=customer_data[feature],
                shap_value=shap_value,
                absolute_impact=abs(shap_value),
                impact_direction=(
                    self._get_impact_direction(
                        shap_value
                    )
                )
            )

            contributions.append(contribution)

        # Rank by absolute impact
        contributions.sort(
            key=lambda item: item.absolute_impact,
            reverse=True
        )

        return ExplanationResponse(
            prediction=prediction,
            base_value=base_value,
            model_output=model_output,
            reconstructed_probability=(
                reconstructed_probability
            ),
            feature_contributions=contributions
        )


# Shared explanation service
explanation_service = ExplanationService(
    model_loader,
    prediction_service
)
