
import logging

from copy import deepcopy
from pathlib import Path
from typing import Any

import pandas as pd
import numpy as np

from backend.app.core.config import settings

from backend.app.core.model_loader import (
    ModelLoader,
    model_loader
)

from backend.app.schemas.analytics import (
    AnalyticsTableResponse
)


logger = logging.getLogger(__name__)


class AnalyticsService:

    def __init__(self, loader: ModelLoader):

        self.loader = loader

        self.tables: dict[
            str, AnalyticsTableResponse
        ] = {}

        self.is_initialized = False

    @staticmethod
    def _read_csv_artifact(
        path: Path
    ) -> AnalyticsTableResponse:

        if not path.is_file():

            raise FileNotFoundError(
                f"Analytics artifact not found: {path.name}"
            )

        df = pd.read_csv(path)

        if df.empty:

            raise ValueError(
                f"Analytics artifact is empty: {path.name}"
            )

        # Convert infinite and missing values
        # into JSON-compatible null values
        df = df.replace(
            [np.inf, -np.inf],
            np.nan
        )

        df = df.astype(object).where(
            pd.notna(df),
            None
        )

        records = df.to_dict(
            orient="records"
        )

        return AnalyticsTableResponse(
            source=path.name,
            total_records=len(records),
            columns=df.columns.tolist(),
            records=records
        )

    def initialize(self) -> None:

        if self.is_initialized:
            return

        if not self.loader.is_loaded:

            raise RuntimeError(
                "Model loader is not initialized"
            )

        artifact_paths = {
            "feature_importance":
                settings.feature_importance_path,

            "shap_importance":
                settings.shap_importance_path,

            "importance_comparison":
                settings.importance_comparison_path
        }

        loaded_tables = {}

        for name, path in artifact_paths.items():

            loaded_tables[name] = (
                self._read_csv_artifact(path)
            )

        self.tables = loaded_tables

        self.is_initialized = True

        logger.info(
            "Analytics service initialized"
        )

    def _ensure_initialized(self) -> None:

        if not self.is_initialized:

            raise RuntimeError(
                "Analytics service is not initialized"
            )

    def get_metrics(self) -> dict[str, Any]:

        self._ensure_initialized()

        return deepcopy(
            self.loader.metrics
        )

    def get_metadata(self) -> dict[str, Any]:

        self._ensure_initialized()

        return deepcopy(
            self.loader.metadata
        )

    def get_feature_schema(self) -> dict[str, Any]:

        self._ensure_initialized()

        return deepcopy(
            self.loader.feature_schema
        )

    def get_feature_importance(
        self
    ) -> AnalyticsTableResponse:

        self._ensure_initialized()

        return self.tables[
            "feature_importance"
        ].model_copy(deep=True)

    def get_shap_importance(
        self
    ) -> AnalyticsTableResponse:

        self._ensure_initialized()

        return self.tables[
            "shap_importance"
        ].model_copy(deep=True)

    def get_importance_comparison(
        self
    ) -> AnalyticsTableResponse:

        self._ensure_initialized()

        return self.tables[
            "importance_comparison"
        ].model_copy(deep=True)


analytics_service = AnalyticsService(
    model_loader
)
