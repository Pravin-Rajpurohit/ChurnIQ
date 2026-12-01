
import json
import logging
from pathlib import Path
from typing import Any

import joblib
from sklearn.pipeline import Pipeline

from backend.app.core.config import settings


logger = logging.getLogger(__name__)


class ModelLoader:

    def __init__(self):

        self.model: Pipeline | None = None

        self.metadata: dict[str, Any] = {}
        self.feature_schema: dict[str, Any] = {}
        self.metrics: dict[str, Any] = {}

        self.is_loaded: bool = False

    @staticmethod
    def _load_json(path: Path) -> dict[str, Any]:

        with path.open("r", encoding="utf-8") as file:
            data = json.load(file)

        if not isinstance(data, dict):
            raise ValueError(
                f"Expected JSON object in {path.name}"
            )

        return data

    def _validate_artifacts(self) -> None:

        required_paths = [
            settings.model_path,
            settings.metadata_path,
            settings.schema_path,
            settings.metrics_path,
            settings.feature_importance_path,
            settings.shap_importance_path,
            settings.importance_comparison_path
        ]

        missing_files = [
            str(path)
            for path in required_paths
            if not path.is_file()
        ]

        if missing_files:
            raise FileNotFoundError(
                f"Missing artifacts: {missing_files}"
            )

    def _validate_model(self) -> None:

        if not isinstance(self.model, Pipeline):
            raise TypeError(
                "Loaded model must be a sklearn Pipeline"
            )

        if not hasattr(self.model, "predict_proba"):
            raise TypeError(
                "Model does not support probability prediction"
            )

        threshold = self.metadata.get(
            "classification_threshold"
        )

        if (
            isinstance(threshold, bool)
            or not isinstance(threshold, (int, float))
            or not 0 < threshold < 1
        ):
            raise ValueError(
                "Invalid classification threshold"
            )

        required_features = self.feature_schema.get(
            "required_features", []
        )

        if not required_features:
            raise ValueError(
                "Required features are missing"
            )

        expected_count = self.metadata.get(
            "original_feature_count"
        )

        if len(required_features) != expected_count:
            raise ValueError(
                "Feature count does not match metadata"
            )

        if list(self.model.feature_names_in_) != required_features:
            raise ValueError(
                "Feature schema does not match trained model"
            )

        if list(self.model.classes_) != [0, 1]:
            raise ValueError(
                "Unexpected model class labels"
            )

    def load(self) -> None:

        if self.is_loaded:
            logger.info("Model is already loaded")
            return

        try:

            logger.info("Loading model artifacts...")

            self._validate_artifacts()

            self.metadata = self._load_json(
                settings.metadata_path
            )

            self.feature_schema = self._load_json(
                settings.schema_path
            )

            self.metrics = self._load_json(
                settings.metrics_path
            )

            self.model = joblib.load(
                settings.model_path
            )

            self._validate_model()

            self.is_loaded = True

            logger.info(
                "Model loaded successfully: %s",
                self.metadata["model_name"]
            )

        except Exception:

            self.model = None
            self.metadata = {}
            self.feature_schema = {}
            self.metrics = {}
            self.is_loaded = False

            logger.exception(
                "Failed to load model artifacts"
            )

            raise

    def get_model(self) -> Pipeline:

        if not self.is_loaded or self.model is None:
            raise RuntimeError(
                "Model has not been initialized"
            )

        return self.model

    @property
    def threshold(self) -> float:

        if not self.is_loaded:
            raise RuntimeError(
                "Model has not been initialized"
            )

        return float(
            self.metadata["classification_threshold"]
        )

    @property
    def required_features(self) -> list[str]:

        if not self.is_loaded:
            raise RuntimeError(
                "Model has not been initialized"
            )

        return list(
            self.feature_schema["required_features"]
        )


# Shared model loader instance
model_loader = ModelLoader()
