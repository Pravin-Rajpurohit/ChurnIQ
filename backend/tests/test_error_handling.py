
from uuid import UUID

import pytest

from fastapi.testclient import TestClient

from backend.app.main import app

from backend.app.core.config import settings

from backend.app.core.model_loader import model_loader

from backend.app.services.batch_service import (
    batch_service
)


@pytest.fixture(scope="module")
def client():

    with TestClient(
        app,
        raise_server_exceptions=False
    ) as test_client:

        yield test_client


def test_not_found_error(client):

    response = client.get("/unknown")

    assert response.status_code == 404

    data = response.json()

    assert data["success"] is False

    assert data["error_code"] == "NOT_FOUND"

    assert data["request_id"] is not None


def test_validation_error(client):

    response = client.post(
        "/api/v1/predict",
        json={}
    )

    assert response.status_code == 422

    data = response.json()

    assert data["error_code"] == "VALIDATION_ERROR"

    assert len(data["details"]) == 19


def test_invalid_file_format(client):

    response = client.post(
        "/api/v1/predict/batch",
        files={
            "file": (
                "invalid.txt",
                b"invalid data",
                "text/plain"
            )
        }
    )

    assert response.status_code == 400

    assert response.json()[
        "error_code"
    ] == "INVALID_INPUT"


def test_invalid_csv(client):

    response = client.post(
        "/api/v1/predict/batch",
        files={
            "file": (
                "invalid.csv",
                b"gender,tenure\nFemale,24",
                "text/csv"
            )
        }
    )

    assert response.status_code == 400

    assert response.json()[
        "error_code"
    ] == "INVALID_INPUT"


def test_request_id_header(client):

    response = client.get("/")

    assert "X-Request-ID" in response.headers

    request_id = response.headers[
        "X-Request-ID"
    ]

    UUID(request_id)


def test_unique_request_ids(client):

    first = client.get("/")

    second = client.get("/")

    assert (
        first.headers["X-Request-ID"]
        != second.headers["X-Request-ID"]
    )


def test_process_time_header(client):

    response = client.get("/")

    assert "X-Process-Time-MS" in response.headers

    assert float(
        response.headers["X-Process-Time-MS"]
    ) >= 0


def test_error_request_id_consistency(client):

    response = client.get("/unknown")

    assert response.json()["request_id"] == (
        response.headers["X-Request-ID"]
    )


def test_method_not_allowed(client):

    response = client.post(
        "/api/v1/health"
    )

    assert response.status_code == 405

    assert response.json()[
        "error_code"
    ] == "METHOD_NOT_ALLOWED"

    assert "allow" in response.headers


def test_file_size_limit(client, monkeypatch):

    monkeypatch.setattr(
        settings,
        "max_upload_size_mb",
        1
    )

    content = b"x" * (1024 * 1024 + 1)

    response = client.post(
        "/api/v1/predict/batch",
        files={
            "file": (
                "large.csv",
                content,
                "text/csv"
            )
        }
    )

    assert response.status_code == 413

    assert response.json()[
        "error_code"
    ] == "FILE_TOO_LARGE"


def test_service_unavailable(client, monkeypatch):

    monkeypatch.setattr(
        model_loader,
        "is_loaded",
        False
    )

    response = client.post(
        "/api/v1/predict/batch",
        files={
            "file": (
                "customers.csv",
                b"gender,tenure\nFemale,24",
                "text/csv"
            )
        }
    )

    assert response.status_code == 503

    assert response.json()[
        "error_code"
    ] == "SERVICE_UNAVAILABLE"


def test_unexpected_server_error(client, monkeypatch):

    def failing_prediction(*args, **kwargs):

        raise RuntimeError(
            "Sensitive internal error"
        )

    monkeypatch.setattr(
        batch_service,
        "predict_batch",
        failing_prediction
    )

    response = client.post(
        "/api/v1/predict/batch",
        files={
            "file": (
                "customers.csv",
                b"gender,tenure\nFemale,24",
                "text/csv"
            )
        }
    )

    assert response.status_code == 500

    assert response.json()[
        "error_code"
    ] == "INTERNAL_SERVER_ERROR"

    assert "Sensitive internal error" not in (
        response.text
    )

    assert response.json()["request_id"] == (
        response.headers["X-Request-ID"]
    )
