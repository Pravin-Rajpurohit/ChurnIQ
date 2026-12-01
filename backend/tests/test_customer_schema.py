
import pytest

from pydantic import ValidationError

from backend.app.schemas.customer import CustomerInput


@pytest.fixture
def valid_customer():

    return {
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


def test_valid_customer(valid_customer):

    customer = CustomerInput(**valid_customer)

    assert customer.tenure == 24
    assert customer.MonthlyCharges == 85.50
    assert len(customer.model_dump()) == 19


@pytest.mark.parametrize(
    "field, invalid_value",
    [
        ("gender", "Unknown"),
        ("SeniorCitizen", 2),
        ("tenure", -5),
        ("tenure", 100),
        ("tenure", "24"),
        ("MonthlyCharges", -100),
        ("TotalCharges", -500),
        ("MonthlyCharges", float("nan")),
        ("TotalCharges", float("inf")),
        ("Contract", "Weekly"),
        ("PaymentMethod", "Cash")
    ]
)
def test_invalid_fields(
    valid_customer,
    field,
    invalid_value
):

    valid_customer[field] = invalid_value

    with pytest.raises(ValidationError):
        CustomerInput(**valid_customer)


def test_missing_field(valid_customer):

    del valid_customer["tenure"]

    with pytest.raises(ValidationError):
        CustomerInput(**valid_customer)


def test_unexpected_field(valid_customer):

    valid_customer["customerID"] = "CUST001"

    with pytest.raises(ValidationError):
        CustomerInput(**valid_customer)


def test_inconsistent_phone_service(valid_customer):

    valid_customer["PhoneService"] = "No"
    valid_customer["MultipleLines"] = "Yes"

    with pytest.raises(ValidationError):
        CustomerInput(**valid_customer)


def test_inconsistent_internet_service(valid_customer):

    valid_customer["InternetService"] = "No"
    valid_customer["StreamingTV"] = "Yes"

    with pytest.raises(ValidationError):
        CustomerInput(**valid_customer)


def test_valid_no_internet_customer(valid_customer):

    valid_customer["InternetService"] = "No"

    services = [
        "OnlineSecurity",
        "OnlineBackup",
        "DeviceProtection",
        "TechSupport",
        "StreamingTV",
        "StreamingMovies"
    ]

    for service in services:
        valid_customer[service] = "No internet service"

    customer = CustomerInput(**valid_customer)

    assert customer.InternetService == "No"


def test_valid_no_phone_customer(valid_customer):

    valid_customer["PhoneService"] = "No"
    valid_customer["MultipleLines"] = "No phone service"

    customer = CustomerInput(**valid_customer)

    assert customer.PhoneService == "No"
