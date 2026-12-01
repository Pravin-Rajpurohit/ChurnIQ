
import pytest

from backend.app.core.model_loader import model_loader

from backend.app.services.analytics_service import (
    AnalyticsService
)

from backend.app.schemas.analytics import (
    AnalyticsTableResponse
)


@pytest.fixture(scope="module")
def service():

    model_loader.load()

    analytics = AnalyticsService(model_loader)

    analytics.initialize()

    return analytics


def test_initialization(service):

    assert service.is_initialized is True

    assert len(service.tables) == 3


def test_metrics(service):

    metrics = service.get_metrics()

    assert isinstance(metrics, dict)

    assert len(metrics) > 0

    assert metrics == model_loader.metrics


def test_metadata(service):

    metadata = service.get_metadata()

    assert metadata["model_name"] == "XGBoost"

    assert metadata["model_version"] == "1.0.0"

    assert metadata[
        "classification_threshold"
    ] == pytest.approx(0.32)


def test_feature_schema(service):

    schema = service.get_feature_schema()

    assert len(schema["required_features"]) == 19

    assert schema[
        "required_features"
    ] == model_loader.required_features


@pytest.mark.parametrize(
    "method_name",
    [
        "get_feature_importance",
        "get_shap_importance",
        "get_importance_comparison"
    ]
)
def test_analytics_tables(service, method_name):

    method = getattr(service, method_name)

    result = method()

    assert isinstance(
        result,
        AnalyticsTableResponse
    )

    assert result.total_records > 0

    assert result.total_records == len(
        result.records
    )

    assert len(result.columns) > 0

    for record in result.records:

        assert set(record.keys()) == set(
            result.columns
        )


def test_metadata_defensive_copy(service):

    metadata = service.get_metadata()

    metadata["model_name"] = "Modified"

    assert service.get_metadata()[
        "model_name"
    ] == "XGBoost"


def test_table_defensive_copy(service):

    result = service.get_shap_importance()

    result.records.clear()

    assert len(
        service.get_shap_importance().records
    ) > 0


def test_uninitialized_service():

    analytics = AnalyticsService(model_loader)

    with pytest.raises(RuntimeError):

        analytics.get_metrics()


def test_repeated_initialization(service):

    original_tables = service.tables

    service.initialize()

    assert service.tables is original_tables
