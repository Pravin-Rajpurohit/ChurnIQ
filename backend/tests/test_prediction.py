
import pytest
import numpy as np
import pandas as pd

from backend.app.core.model_loader import model_loader

from backend.app.schemas.customer import CustomerInput
from backend.app.schemas.prediction import PredictionResponse

from backend.app.services.prediction_service import (
    PredictionService
)


@pytest.fixture(scope="module")
def service():

    model_loader.load()

    return PredictionService(model_loader)


@pytest.fixture
def customer():

    return CustomerInput(
        gender="Female",
        SeniorCitizen=0,
        Partner="Yes",
        Dependents="No",
        tenure=24,
        PhoneService="Yes",
        MultipleLines="No",
        InternetService="Fiber optic",
        OnlineSecurity="No",
        OnlineBackup="Yes",
        DeviceProtection="No",
        TechSupport="No",
        StreamingTV="Yes",
        StreamingMovies="Yes",
        Contract="Month-to-month",
        PaperlessBilling="Yes",
        PaymentMethod="Electronic check",
        MonthlyCharges=85.50,
        TotalCharges=2052.00
    )


def test_prediction_response(service, customer):

    result = service.predict(customer)

    assert isinstance(result, PredictionResponse)


def test_probability_range(service, customer):

    result = service.predict(customer)

    assert 0 <= result.churn_probability <= 1


def test_classification_threshold(service, customer):

    result = service.predict(customer)

    assert result.classification_threshold == pytest.approx(0.32)


def test_prediction_logic(service, customer):

    result = service.predict(customer)

    expected = int(
        result.churn_probability
        >= result.classification_threshold
    )

    assert result.prediction == expected


def test_prediction_label(service, customer):

    result = service.predict(customer)

    expected_label = (
        "Churn" if result.prediction == 1 else "No Churn"
    )

    assert result.prediction_label == expected_label


def test_feature_order(service, customer):

    input_df = service._prepare_input(customer)

    assert input_df.shape == (1, 19)

    assert list(input_df.columns) == (
        model_loader.required_features
    )


def test_model_probability_consistency(service, customer):

    result = service.predict(customer)

    input_df = pd.DataFrame(
        [customer.model_dump()],
        columns=model_loader.required_features
    )

    expected_probability = (
        model_loader.get_model()
        .predict_proba(input_df)[0, 1]
    )

    np.testing.assert_allclose(
        result.churn_probability,
        expected_probability,
        rtol=1e-7,
        atol=1e-8
    )


def test_repeatable_prediction(service, customer):

    first = service.predict(customer)
    second = service.predict(customer)

    assert first == second


@pytest.mark.parametrize(
    "probability, expected_risk",
    [
        (0.00, "Low"),
        (0.10, "Low"),
        (0.16, "Medium"),
        (0.25, "Medium"),
        (0.32, "High"),
        (0.50, "High"),
        (0.66, "Very High"),
        (0.90, "Very High"),
        (1.00, "Very High")
    ]
)
def test_risk_levels(probability, expected_risk):

    result = PredictionService._get_risk_level(
        probability,
        threshold=0.32
    )

    assert result == expected_risk


def test_model_metadata(service, customer):

    result = service.predict(customer)

    assert result.model_name == "XGBoost"
    assert result.model_version == "1.0.0"
