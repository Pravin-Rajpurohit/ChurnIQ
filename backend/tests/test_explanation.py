
import pytest
import numpy as np

from backend.app.core.model_loader import model_loader

from backend.app.services.prediction_service import (
    prediction_service
)

from backend.app.services.explanation_service import (
    ExplanationService
)

from backend.app.schemas.explanation import (
    ExplanationResponse
)

# Reuse existing customer fixture
from backend.tests.test_prediction import customer


@pytest.fixture(scope="module")
def explainer_service():

    model_loader.load()

    service = ExplanationService(
        model_loader,
        prediction_service
    )

    service.initialize()

    return service


@pytest.fixture
def result(explainer_service, customer):

    return explainer_service.explain(customer)


def test_initialization(explainer_service):

    assert explainer_service.is_initialized
    assert explainer_service.explainer is not None


def test_transformed_feature_count(explainer_service):

    assert len(explainer_service.feature_names) == 46


def test_feature_mapping(explainer_service):

    assert len(explainer_service.feature_mapping) == 46

    assert set(
        explainer_service.feature_mapping.values()
    ) == set(model_loader.required_features)


def test_explanation_response(result):

    assert isinstance(result, ExplanationResponse)


def test_original_feature_count(result):

    assert len(result.feature_contributions) == 19


def test_probability_reconstruction(result):

    assert result.reconstructed_probability == (
        pytest.approx(
            result.prediction.churn_probability,
            rel=1e-5,
            abs=1e-6
        )
    )


def test_shap_additivity(result):

    total_contribution = sum(
        item.shap_value
        for item in result.feature_contributions
    )

    assert (
        result.base_value + total_contribution
    ) == pytest.approx(result.model_output)


def test_contribution_ranking(result):

    impacts = [
        item.absolute_impact
        for item in result.feature_contributions
    ]

    assert impacts == sorted(
        impacts,
        reverse=True
    )


def test_finite_shap_values(result):

    for item in result.feature_contributions:

        assert np.isfinite(item.shap_value)


def test_impact_direction(result):

    for item in result.feature_contributions:

        if item.shap_value > 1e-10:

            assert item.impact_direction == (
                "Increases Risk"
            )

        elif item.shap_value < -1e-10:

            assert item.impact_direction == (
                "Decreases Risk"
            )

        else:

            assert item.impact_direction == "Neutral"


def test_uninitialized_service(customer):

    service = ExplanationService(
        model_loader,
        prediction_service
    )

    with pytest.raises(RuntimeError):

        service.explain(customer)


def test_repeated_initialization(explainer_service):

    first = explainer_service.explainer

    explainer_service.initialize()

    second = explainer_service.explainer

    assert first is second
