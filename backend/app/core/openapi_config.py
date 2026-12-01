
from backend.app.schemas.error import ErrorResponse


API_DESCRIPTION = """
## Customer Churn Intelligence API

A machine learning-powered REST API for predicting
customer churn and explaining individual predictions.

### Core capabilities

* Single customer churn prediction
* Batch prediction through CSV uploads
* Individual SHAP-based explanations
* Model performance analytics
* Global feature importance analysis
* Customer risk classification

### Machine Learning Model

- Algorithm: XGBoost
- Model version: 1.0.0
- Classification threshold: 0.32
- Input features: 19
- Explainability: SHAP

### Batch Prediction

Upload a CSV containing the required customer features.

The API supports partial failure handling, allowing valid
customers to receive predictions even when other records
contain validation errors.

### Error Handling

The API returns standardized error responses containing
an error code, message and unique request ID.

### Observability

Responses include request identifiers and, for normally
handled requests, application processing-time headers.

### Important

Predictions represent estimated churn risk and should
support business decisions rather than be treated as
guaranteed customer outcomes.
"""


API_TAGS = [
    {
        "name": "Root",
        "description": "Application information."
    },
    {
        "name": "Health",
        "description": (
            "Application health and service readiness."
        )
    },
    {
        "name": "Prediction",
        "description": (
            "Single customer prediction, SHAP explanations "
            "and bulk CSV prediction."
        )
    },
    {
        "name": "Analytics",
        "description": (
            "Offline model evaluation metrics, metadata "
            "and feature importance analysis."
        )
    }
]


ERROR_RESPONSES = {
    400: {
        "model": ErrorResponse,
        "description": "Invalid request or CSV structure"
    },
    413: {
        "model": ErrorResponse,
        "description": "Uploaded file exceeds size limit"
    },
    422: {
        "model": ErrorResponse,
        "description": "Request validation failed"
    },
    500: {
        "model": ErrorResponse,
        "description": "Internal application error"
    },
    503: {
        "model": ErrorResponse,
        "description": "Required service is unavailable"
    }
}
