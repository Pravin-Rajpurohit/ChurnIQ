
import csv
import math

from io import StringIO

import pytest


BASE_URL = "/api/v1"


def create_batch_csv(customers):

    buffer = StringIO()

    writer = csv.DictWriter(
        buffer,
        fieldnames=list(customers[0].keys())
    )

    writer.writeheader()
    writer.writerows(customers)

    return buffer.getvalue().encode("utf-8")


# =====================================
# APPLICATION HEALTH TESTS
# =====================================

def test_root_endpoint(api_client):

    response = api_client.get("/")

    assert response.status_code == 200

    data = response.json()

    assert "message" in data
    assert "version" in data
    assert data["documentation"] == "/docs"


def test_health_endpoint(api_client):

    response = api_client.get(
        f"{BASE_URL}/health"
    )

    assert response.status_code == 200

    assert response.json()["status"] == "healthy"


def test_readiness_endpoint(api_client):

    response = api_client.get(
        f"{BASE_URL}/health/ready"
    )

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "ready"
    assert data["model_loaded"] is True
    assert data["explanation_initialized"] is True
    assert data["analytics_initialized"] is True


# =====================================
# PREDICTION API TESTS
# =====================================

def test_single_prediction(
    api_client,
    valid_customer_payload
):

    response = api_client.post(
        f"{BASE_URL}/predict",
        json=valid_customer_payload
    )

    assert response.status_code == 200

    data = response.json()

    probability = data["churn_probability"]
    threshold = data["classification_threshold"]

    assert 0 <= probability <= 1

    assert threshold == pytest.approx(0.32)

    assert data["prediction"] == int(
        probability >= threshold
    )

    assert data["model_name"] == "XGBoost"

    assert data["model_version"] == "1.0.0"


def test_prediction_label(
    api_client,
    valid_customer_payload
):

    response = api_client.post(
        f"{BASE_URL}/predict",
        json=valid_customer_payload
    )

    assert response.status_code == 200

    data = response.json()

    expected_label = (
        "Churn"
        if data["prediction"] == 1
        else "No Churn"
    )

    assert data["prediction_label"] == expected_label


def test_prediction_repeatability(
    api_client,
    valid_customer_payload
):

    first = api_client.post(
        f"{BASE_URL}/predict",
        json=valid_customer_payload
    )

    second = api_client.post(
        f"{BASE_URL}/predict",
        json=valid_customer_payload
    )

    assert first.status_code == 200
    assert second.status_code == 200

    assert first.json() == second.json()


@pytest.mark.parametrize(
    "field,value",
    [
        ("tenure", -1),
        ("tenure", 100),
        ("MonthlyCharges", -50),
        ("gender", "Unknown"),
        ("Contract", "Invalid"),
        ("InternetService", "Invalid")
    ]
)
def test_invalid_prediction_input(
    api_client,
    valid_customer_payload,
    field,
    value
):

    valid_customer_payload[field] = value

    response = api_client.post(
        f"{BASE_URL}/predict",
        json=valid_customer_payload
    )

    assert response.status_code == 422

    assert response.json()[
        "error_code"
    ] == "VALIDATION_ERROR"


# =====================================
# EXPLANATION API TESTS
# =====================================

def test_explanation_endpoint(
    api_client,
    valid_customer_payload
):

    response = api_client.post(
        f"{BASE_URL}/predict/explain",
        json=valid_customer_payload
    )

    assert response.status_code == 200

    data = response.json()

    assert len(
        data["feature_contributions"]
    ) == 19

    assert data["explanation_unit"] == "log_odds"

    assert math.isfinite(data["base_value"])

    assert math.isfinite(data["model_output"])


def test_explanation_probability_consistency(
    api_client,
    valid_customer_payload
):

    prediction = api_client.post(
        f"{BASE_URL}/predict",
        json=valid_customer_payload
    )

    explanation = api_client.post(
        f"{BASE_URL}/predict/explain",
        json=valid_customer_payload
    )

    assert prediction.status_code == 200
    assert explanation.status_code == 200

    prediction_data = prediction.json()
    explanation_data = explanation.json()

    assert explanation_data[
        "reconstructed_probability"
    ] == pytest.approx(
        prediction_data["churn_probability"],
        abs=1e-6
    )

    assert explanation_data[
        "prediction"
    ] == prediction_data


def test_shap_additivity(
    api_client,
    valid_customer_payload
):

    response = api_client.post(
        f"{BASE_URL}/predict/explain",
        json=valid_customer_payload
    )

    assert response.status_code == 200

    data = response.json()

    shap_sum = sum(
        item["shap_value"]
        for item in data["feature_contributions"]
    )

    assert (
        data["base_value"] + shap_sum
    ) == pytest.approx(
        data["model_output"],
        abs=1e-6
    )


# =====================================
# BATCH PREDICTION TESTS
# =====================================

def test_batch_prediction(
    api_client,
    valid_customer_payload
):

    customers = [
        {
            "customerID": "CUST001",
            **valid_customer_payload
        },
        {
            "customerID": "CUST002",
            **valid_customer_payload,
            "tenure": 48
        }
    ]

    response = api_client.post(
        f"{BASE_URL}/predict/batch",
        files={
            "file": (
                "customers.csv",
                create_batch_csv(customers),
                "text/csv"
            )
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["summary"]["total_customers"] == 2

    assert data["summary"][
        "successful_predictions"
    ] == 2

    assert len(data["predictions"]) == 2

    assert data["validation_errors"] == []


def test_batch_partial_failure(
    api_client,
    valid_customer_payload
):

    customers = [
        {
            "customerID": "VALID001",
            **valid_customer_payload
        },
        {
            "customerID": "INVALID001",
            **valid_customer_payload,
            "tenure": -10
        }
    ]

    response = api_client.post(
        f"{BASE_URL}/predict/batch",
        files={
            "file": (
                "customers.csv",
                create_batch_csv(customers),
                "text/csv"
            )
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["summary"][
        "successful_predictions"
    ] == 1

    assert data["summary"][
        "failed_predictions"
    ] == 1

    assert data["validation_errors"][0][
        "customer_id"
    ] == "INVALID001"


def test_single_batch_consistency(
    api_client,
    valid_customer_payload
):

    single = api_client.post(
        f"{BASE_URL}/predict",
        json=valid_customer_payload
    )

    batch = api_client.post(
        f"{BASE_URL}/predict/batch",
        files={
            "file": (
                "customers.csv",
                create_batch_csv(
                    [valid_customer_payload]
                ),
                "text/csv"
            )
        }
    )

    assert single.status_code == 200
    assert batch.status_code == 200

    single_data = single.json()

    batch_data = batch.json()[
        "predictions"
    ][0]["prediction"]

    assert batch_data[
        "churn_probability"
    ] == pytest.approx(
        single_data["churn_probability"],
        abs=1e-6
    )

    assert batch_data[
        "prediction"
    ] == single_data["prediction"]


# =====================================
# ANALYTICS API TESTS
# =====================================

@pytest.mark.parametrize(
    "endpoint",
    [
        "metrics",
        "metadata",
        "schema",
        "feature-importance",
        "shap-importance",
        "importance-comparison"
    ]
)
def test_analytics_endpoints(
    api_client,
    endpoint
):

    response = api_client.get(
        f"{BASE_URL}/analytics/{endpoint}"
    )

    assert response.status_code == 200

    assert isinstance(response.json(), dict)

    assert len(response.json()) > 0


def test_metadata_consistency(
    api_client,
    valid_customer_payload
):

    metadata = api_client.get(
        f"{BASE_URL}/analytics/metadata"
    )

    prediction = api_client.post(
        f"{BASE_URL}/predict",
        json=valid_customer_payload
    )

    assert metadata.status_code == 200
    assert prediction.status_code == 200

    metadata_data = metadata.json()
    prediction_data = prediction.json()

    for field in [
        "model_name",
        "model_version",
        "classification_threshold"
    ]:

        assert metadata_data[field] == (
            prediction_data[field]
        )


# =====================================
# CORS TESTS
# =====================================

def test_allowed_cors_origin(api_client):

    origin = "http://localhost:5173"

    response = api_client.options(
        f"{BASE_URL}/predict",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers":
                "content-type"
        }
    )

    assert response.status_code == 200

    assert response.headers[
        "access-control-allow-origin"
    ] == origin


def test_disallowed_cors_origin(api_client):

    response = api_client.options(
        f"{BASE_URL}/predict",
        headers={
            "Origin": "https://untrusted.example",
            "Access-Control-Request-Method": "POST"
        }
    )

    assert response.status_code == 400

    assert (
        "access-control-allow-origin"
        not in response.headers
    )


# =====================================
# API DOCUMENTATION TESTS
# =====================================

def test_swagger_documentation(api_client):

    response = api_client.get("/docs")

    assert response.status_code == 200


def test_openapi_schema(api_client):

    response = api_client.get("/openapi.json")

    assert response.status_code == 200

    paths = response.json()["paths"]

    assert f"{BASE_URL}/predict" in paths

    assert f"{BASE_URL}/predict/explain" in paths

    assert f"{BASE_URL}/predict/batch" in paths

    assert f"{BASE_URL}/analytics/metrics" in paths



# =====================================
# SERVICE FAILURE TESTS
# =====================================

from backend.app.core.model_loader import (
    model_loader
)

from backend.app.services.prediction_service import (
    prediction_service
)

from backend.app.services.explanation_service import (
    explanation_service
)

from backend.app.services.analytics_service import (
    analytics_service
)


def test_model_unavailable(
    api_client,
    valid_customer_payload,
    monkeypatch
):

    monkeypatch.setattr(
        model_loader,
        "is_loaded",
        False
    )

    response = api_client.post(
        f"{BASE_URL}/predict",
        json=valid_customer_payload
    )

    assert response.status_code == 503

    assert response.json()[
        "error_code"
    ] == "SERVICE_UNAVAILABLE"


def test_explanation_unavailable(
    api_client,
    valid_customer_payload,
    monkeypatch
):

    monkeypatch.setattr(
        explanation_service,
        "is_initialized",
        False
    )

    response = api_client.post(
        f"{BASE_URL}/predict/explain",
        json=valid_customer_payload
    )

    assert response.status_code == 503


def test_analytics_unavailable(
    api_client,
    monkeypatch
):

    monkeypatch.setattr(
        analytics_service,
        "is_initialized",
        False
    )

    response = api_client.get(
        f"{BASE_URL}/analytics/metrics"
    )

    assert response.status_code == 503


def test_readiness_failure(
    api_client,
    monkeypatch
):

    monkeypatch.setattr(
        model_loader,
        "is_loaded",
        False
    )

    response = api_client.get(
        f"{BASE_URL}/health/ready"
    )

    assert response.status_code == 503


def test_prediction_internal_failure(
    api_client,
    valid_customer_payload,
    monkeypatch
):

    def failing_predict(*args, **kwargs):

        raise RuntimeError(
            "Simulated prediction failure"
        )

    monkeypatch.setattr(
        prediction_service,
        "predict",
        failing_predict
    )

    response = api_client.post(
        f"{BASE_URL}/predict",
        json=valid_customer_payload
    )

    assert response.status_code == 500

    assert response.json()[
        "error_code"
    ] == "PREDICTION_ERROR"

    assert "Simulated prediction failure" not in (
        response.text
    )


def test_explanation_internal_failure(
    api_client,
    valid_customer_payload,
    monkeypatch
):

    def failing_explain(*args, **kwargs):

        raise RuntimeError(
            "Simulated explanation failure"
        )

    monkeypatch.setattr(
        explanation_service,
        "explain",
        failing_explain
    )

    response = api_client.post(
        f"{BASE_URL}/predict/explain",
        json=valid_customer_payload
    )

    assert response.status_code == 500

    assert response.json()[
        "error_code"
    ] == "PREDICTION_ERROR"

    assert "Simulated explanation failure" not in (
        response.text
    )


def test_documented_validation_error(api_client):
    response = api_client.get("/openapi.json")

    assert response.status_code == 200

    schema = response.json()

    validation_response = schema["paths"][
        "/api/v1/predict"
    ]["post"]["responses"]["422"]

    response_schema = validation_response[
        "content"
    ]["application/json"]["schema"]

    assert response_schema["$ref"] == (
        "#/components/schemas/ErrorResponse"
    )


def test_documented_batch_errors(api_client):
    response = api_client.get("/openapi.json")

    assert response.status_code == 200

    schema = response.json()

    responses = schema["paths"][
        "/api/v1/predict/batch"
    ]["post"]["responses"]

    for status_code in ["400", "413", "422", "500", "503"]:
        assert status_code in responses


def test_customer_schema_example(api_client):
    response = api_client.get("/openapi.json")

    assert response.status_code == 200

    schema = response.json()

    customer_schema = schema["components"][
        "schemas"
    ]["CustomerInput"]

    assert "examples" in customer_schema

    examples = customer_schema["examples"]

    assert len(examples) > 0
    assert len(examples[0]) == 19