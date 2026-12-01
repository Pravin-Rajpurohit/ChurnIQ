from pathlib import Path
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


# Resolve the project root directory
BASE_DIR = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):

    # Application configuration
    app_name: str = "Customer Churn Prediction API"
    app_version: str = "1.0.0"
    api_prefix: str = "/api/v1"

    # Environment configuration
    environment: Literal[
        "development", "testing", "production"
    ] = "development"

    debug: bool = False

    # CORS configuration
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "https://churniq-frontend-b4wn.onrender.com",
    ]

    # Batch prediction configuration
    max_upload_size_mb: int = 5
    max_batch_rows: int = 10000

    # Artifact directory
    artifact_dir: Path = BASE_DIR / "artifacts"

    # Model artifact paths
    @property
    def model_path(self) -> Path:
        return self.artifact_dir / "churn_pipeline.joblib"

    @property
    def metadata_path(self) -> Path:
        return self.artifact_dir / "model_metadata.json"

    @property
    def schema_path(self) -> Path:
        return self.artifact_dir / "feature_schema.json"

    @property
    def metrics_path(self) -> Path:
        return self.artifact_dir / "evaluation_metrics.json"

    @property
    def feature_importance_path(self) -> Path:
        return self.artifact_dir / "feature_importance.csv"

    @property
    def shap_importance_path(self) -> Path:
        return self.artifact_dir / "shap_importance.csv"

    @property
    def importance_comparison_path(self) -> Path:
        return self.artifact_dir / "importance_comparison.csv"

    # Environment variable configuration
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


# Create a shared settings instance
settings = Settings()