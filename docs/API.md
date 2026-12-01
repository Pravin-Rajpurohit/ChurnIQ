
# Customer Churn Intelligence API

## 1. Overview

A machine learning-powered REST API for customer churn
prediction, explainability and model performance analytics.

### Technology Stack

- Python 3.12
- FastAPI
- Pydantic
- Scikit-learn
- XGBoost
- SHAP
- Pandas
- NumPy
- Pytest

## 2. Base URL

http://127.0.0.1:8000/api/v1

API Version: 1.0.0

## 3. Interactive Documentation

- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc
- OpenAPI: http://127.0.0.1:8000/openapi.json

## 4. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Application health |
| GET | /health/ready | Service readiness |
| POST | /predict | Single prediction |
| POST | /predict/explain | SHAP explanation |
| POST | /predict/batch | Batch prediction |
| GET | /analytics/metrics | Model evaluation |
| GET | /analytics/metadata | Model metadata |
| GET | /analytics/schema | Feature schema |
| GET | /analytics/feature-importance | Feature importance |
| GET | /analytics/shap-importance | Global SHAP importance |
| GET | /analytics/importance-comparison | Importance comparison |

## 5. Model Information

| Parameter | Value |
|---|---|
| Algorithm | XGBoost |
| Model Version | 1.0.0 |
| Input Features | 19 |
| Transformed Features | 46 |
| Training Samples | 5634 |
| Testing Samples | 1409 |
| Classification Threshold | 0.32 |
| Explainability | SHAP |

## 6. Model Performance

| Metric | Value |
|---|---|
| Accuracy | 76.37% |
| Precision | 53.95% |
| Recall | 74.87% |
| F1 Score | 62.71% |
| ROC-AUC | 84.76% |
| Average Precision | 66.46% |

These metrics represent offline test-set evaluation.

## 7. Single Customer Prediction

Endpoint: POST /predict

Content-Type: application/json

The request must contain all 19 customer features.

### Example Request

```json
{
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
```

### Example Response

```json
{
    "churn_probability": 0.4714132845401764,
    "classification_threshold": 0.32,
    "prediction": 1,
    "prediction_label": "Churn",
    "risk_level": "High",
    "model_name": "XGBoost",
    "model_version": "1.0.0"
}
```

## 8. Risk Classification

| Risk Level | Probability |
|---|---|
| Low | 0% to below 16% |
| Medium | 16% to below 32% |
| High | 32% to below 66% |
| Very High | 66% to 100% |

A customer is classified as likely to churn when
the predicted probability is greater than or equal
to the configured classification threshold.

Risk categories are application-level heuristics.

## 9. Explainable Prediction

Endpoint: POST /predict/explain

The endpoint returns:

- Customer prediction
- SHAP base value
- Model output
- Reconstructed probability
- Individual feature contributions
- Feature impact direction

SHAP contributions are expressed in log-odds.

Positive contributions increase predicted churn risk,
while negative contributions decrease predicted risk.

SHAP explanations describe model behavior and do
not establish causation.

## 10. Batch Prediction

Endpoint: POST /predict/batch

Content-Type: multipart/form-data

Form field: file

### Default Upload Requirements

- Supported format: UTF-8 CSV
- Maximum file size: 5 MB
- Maximum records: 10000
- Required features: 19
- Optional column: customerID

### Response Components

- Total customers
- Successful predictions
- Failed predictions
- Predicted churn count
- Predicted non-churn count
- Average churn probability
- Predicted churn rate
- Risk distribution
- Individual predictions
- Row-level validation errors

The API supports partial failure handling.

Invalid customer records do not prevent valid
customer records from receiving predictions.

Invalid CSV structure causes the request to fail.

Churn rate and average probability are calculated
using successful predictions only.

## 11. Error Handling

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 400 | Invalid request |
| 404 | Endpoint not found |
| 405 | Method not allowed |
| 413 | File too large |
| 422 | Validation failed |
| 500 | Internal server error |
| 503 | Service unavailable |

### Example Error Response

```json
{
    "success": false,
    "error_code": "INVALID_INPUT",
    "message": "Only CSV files are supported",
    "request_id": "generated-uuid",
    "details": null
}
```

## 12. Observability

The application supports:

- Centralized exception handling
- Console logging
- Unique request identifiers
- Request processing-time measurement
- Application health checks
- Service readiness checks

### Response Headers

- X-Request-ID
- X-Process-Time-MS

Processing-time headers are available for normally
handled requests.

## 13. CORS Configuration

Allowed local frontend origins:

- http://localhost:5173
- http://127.0.0.1:5173

## 14. Run the Backend

```bash
python -m uvicorn backend.app.main:app --reload
```

## 15. Automated Testing

```bash
python -m pytest backend/tests/ -v
```

### Code Coverage

```bash
python -m pytest backend/tests/ --cov=backend.app --cov-branch --cov-report=term-missing --cov-report=html
```

## 16. Current Limitations

- Predictions are based on historical training data.
- Analytics represent offline model evaluation.
- Authentication is not currently implemented.
- Rate limiting is not currently implemented.
- Production load testing is pending.
- Live model drift monitoring is not implemented.

## 17. Future Enhancements

- React analytics dashboard
- Docker containerization
- Cloud deployment
- CI/CD pipeline
- Authentication and authorization
- Production monitoring
- Model drift detection
