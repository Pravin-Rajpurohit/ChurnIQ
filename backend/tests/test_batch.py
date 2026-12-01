
import csv
from io import StringIO

import pytest

from backend.app.core.config import settings

from backend.app.core.model_loader import model_loader

from backend.app.services.batch_service import (
    BatchService,
    BatchInputError
)

from backend.app.services.prediction_service import (
    prediction_service
)

from backend.app.schemas.customer import CustomerInput

from backend.app.schemas.batch import (
    BatchPredictionResponse
)


@pytest.fixture(scope="module")
def service():

    model_loader.load()

    return BatchService(model_loader)


@pytest.fixture
def customer():

    return {
        "customerID": "CUST001",
        "gender": "Female",
        "SeniorCitizen": 0,
        "Partner": "Yes",
        "Dependents": "No",
        "tenure": 24,
        "PhoneService": "Yes",
        "MultipleLines": "No",
        "InternetService": "Fiber optic",
        "OnlineSecurity": "No",
        "OnlineBackup": "Yes",
        "DeviceProtection": "No",
        "TechSupport": "No",
        "StreamingTV": "Yes",
        "StreamingMovies": "Yes",
        "Contract": "Month-to-month",
        "PaperlessBilling": "Yes",
        "PaymentMethod": "Electronic check",
        "MonthlyCharges": 85.50,
        "TotalCharges": 2052.00
    }


def create_csv(customers):

    buffer = StringIO()

    writer = csv.DictWriter(
        buffer,
        fieldnames=list(customers[0].keys())
    )

    writer.writeheader()
    writer.writerows(customers)

    return buffer.getvalue().encode("utf-8")


# Test 1
def test_valid_batch(service, customer):

    content = create_csv([customer])

    result = service.predict_batch(
        content,
        "customers.csv"
    )

    assert isinstance(
        result,
        BatchPredictionResponse
    )

    assert result.summary.total_customers == 1
    assert result.summary.successful_predictions == 1
    assert result.summary.failed_predictions == 0


# Test 2
def test_multiple_customers(service, customer):

    customers = [
        customer,
        {**customer, "customerID": "CUST002"},
        {**customer, "customerID": "CUST003"}
    ]

    result = service.predict_batch(
        create_csv(customers),
        "customers.csv"
    )

    assert result.summary.total_customers == 3
    assert len(result.predictions) == 3


# Test 3
def test_partial_failure(service, customer):

    customers = [
        customer,
        {
            **customer,
            "customerID": "INVALID001",
            "tenure": -10
        }
    ]

    result = service.predict_batch(
        create_csv(customers),
        "customers.csv"
    )

    assert result.summary.successful_predictions == 1
    assert result.summary.failed_predictions == 1

    assert len(result.validation_errors) == 1

    assert (
        result.validation_errors[0].customer_id
        == "INVALID001"
    )


# Test 4
def test_all_invalid_customers(service, customer):

    invalid = {
        **customer,
        "tenure": -10
    }

    result = service.predict_batch(
        create_csv([invalid]),
        "customers.csv"
    )

    assert result.summary.successful_predictions == 0
    assert result.summary.failed_predictions == 1
    assert result.predictions == []


# Test 5
def test_empty_file(service):

    with pytest.raises(BatchInputError):

        service.predict_batch(
            b"",
            "empty.csv"
        )


# Test 6
def test_missing_columns(service):

    content = b"customerID,gender\nCUST001,Female"

    with pytest.raises(
        BatchInputError,
        match="Missing required columns"
    ):

        service.predict_batch(
            content,
            "invalid.csv"
        )


# Test 7
def test_unexpected_columns(service, customer):

    invalid = {
        **customer,
        "UnknownColumn": "value"
    }

    with pytest.raises(
        BatchInputError,
        match="Unexpected columns"
    ):

        service.predict_batch(
            create_csv([invalid]),
            "invalid.csv"
        )


# Test 8
def test_duplicate_columns(service):

    content = b"gender,gender\nFemale,Male"

    with pytest.raises(
        BatchInputError,
        match="Duplicate CSV columns"
    ):

        service.predict_batch(
            content,
            "duplicate.csv"
        )


# Test 9
def test_inconsistent_columns(service):

    content = b"gender,tenure\nFemale,24,extra"

    with pytest.raises(BatchInputError):

        service.predict_batch(
            content,
            "invalid.csv"
        )


# Test 10
def test_leading_empty_line(service, customer):

    content = b"\n\n" + create_csv([customer])

    result = service.predict_batch(
        content,
        "customers.csv"
    )

    assert result.summary.successful_predictions == 1


# Test 11
def test_optional_customer_id(service, customer):

    customer.pop("customerID")

    result = service.predict_batch(
        create_csv([customer]),
        "customers.csv"
    )

    assert result.summary.successful_predictions == 1
    assert result.predictions[0].customer_id is None


# Test 12
def test_invalid_numeric_value(service, customer):

    invalid = {
        **customer,
        "MonthlyCharges": "invalid"
    }

    result = service.predict_batch(
        create_csv([invalid]),
        "customers.csv"
    )

    assert result.summary.failed_predictions == 1


# Test 13
def test_prediction_consistency(service, customer):

    batch_result = service.predict_batch(
        create_csv([customer]),
        "customers.csv"
    )

    single_customer = {
        key: value
        for key, value in customer.items()
        if key != "customerID"
    }

    single_result = prediction_service.predict(
        CustomerInput(**single_customer)
    )

    batch_probability = (
        batch_result.predictions[0]
        .prediction.churn_probability
    )

    assert batch_probability == pytest.approx(
        single_result.churn_probability,
        abs=1e-6
    )


# Test 14
def test_summary_consistency(service, customer):

    result = service.predict_batch(
        create_csv([customer, customer]),
        "customers.csv"
    )

    summary = result.summary

    assert summary.total_customers == (
        summary.successful_predictions
        + summary.failed_predictions
    )

    assert summary.successful_predictions == (
        summary.predicted_churn
        + summary.predicted_no_churn
    )

    assert sum(
        summary.risk_distribution.values()
    ) == summary.successful_predictions

    assert summary.predicted_churn_rate == pytest.approx(
        summary.predicted_churn
        / summary.successful_predictions
    )


# Test 15
def test_maximum_batch_rows(
    service,
    customer,
    monkeypatch
):

    monkeypatch.setattr(
        settings,
        "max_batch_rows",
        2
    )

    customers = [
        customer,
        customer,
        customer
    ]

    with pytest.raises(
        BatchInputError,
        match="Maximum"
    ):

        service.predict_batch(
            create_csv(customers),
            "large.csv"
        )


# Test 16
def test_invalid_encoding(service):

    with pytest.raises(BatchInputError):

        service.predict_batch(
            b"\xff\xfe\xff",
            "invalid.csv"
        )
