
import pytest

from fastapi.testclient import TestClient

from backend.app.main import app


@pytest.fixture(scope="session")
def api_client():

    with TestClient(
        app,
        raise_server_exceptions=False
    ) as client:

        yield client


@pytest.fixture
def valid_customer_payload():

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
