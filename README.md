# ChurnIQ — Customer Churn Intelligence Platform

An end-to-end machine learning and full-stack analytics platform for predicting customer churn, explaining individual predictions, and identifying customers at risk of leaving.

![CI](https://github.com/Pravin-Rajpurohit/ChurnIQ/actions/workflows/ci.yml/badge.svg)
![Python](https://img.shields.io/badge/Python-3.12-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688)
![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-Frontend-3178C6)
![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED)
![Tests](https://img.shields.io/badge/Automated_Tests-326-success)

## Live Demo

- **Application:** https://churniq-frontend-b4wn.onrender.com
- **API Documentation:** https://churniq-3bji.onrender.com/docs
- **Backend Readiness:** https://churniq-3bji.onrender.com/api/v1/health/ready

The application is hosted on Render's free tier. Initial API requests may experience cold-start delays.


## Application Preview

### Analytics Dashboard

![Analytics Dashboard](docs/screenshots/dashboard.png)

### Customer Churn Prediction

![Customer Prediction](docs/screenshots/prediction.png)

### SHAP Explainability

![SHAP Explainability](docs/screenshots/explainability.png)

### Batch Prediction

![Batch Prediction](docs/screenshots/batch-prediction.png)

---

## 1. Business Problem

Customer churn directly affects recurring revenue and customer acquisition costs. Traditional retention strategies often rely on reactive interventions rather than identifying at-risk customers in advance.

ChurnIQ addresses this problem by combining predictive machine learning, explainable AI, customer segmentation and an interactive analytics interface.

### Objectives

- Identify customers with a high probability of churn.
- Explain the factors contributing to individual predictions.
- Support targeted customer retention decisions.
- Enable bulk customer risk assessment through CSV processing.
- Deliver a reproducible, tested and deployable ML application.

## 2. Key Features

| Feature | Description |
|---|---|
| Analytics Dashboard | Model performance, confusion matrix, feature importance and calibration metrics |
| Customer Prediction | Individual churn probability using 19 customer attributes |
| Risk Classification | Low, Medium, High and Very High risk categories |
| Explainable AI | SHAP-based local and global feature contributions |
| Batch Prediction | CSV-based processing of up to 10,000 customer records |
| Data Validation | Schema validation and row-level error reporting |
| Results Export | Downloadable predictions and validation reports |
| Health Monitoring | API health and model readiness endpoints |
| Automated Testing | Backend, frontend and container integration checks |
| Cloud Deployment | Independently deployed frontend and backend |

## 3. System Architecture

```mermaid
flowchart TD
    U[User] --> F[React and TypeScript Frontend]
    F --> A[FastAPI REST API]
    A --> V[Pydantic Validation]
    V --> P[Prediction Service]
    V --> B[Batch Processing Service]
    V --> E[Explainability Service]
    P --> M[Serialized ML Pipeline]
    B --> M
    E --> M
    E --> S[SHAP Explainer]
    M --> X[XGBoost Classifier]
    A --> D[Analytics Service]
    D --> R[Model Evaluation Artifacts]
    X --> O[Churn Probability and Risk]
    S --> O
    O --> F
```

The frontend communicates with a modular FastAPI backend through REST APIs. The backend loads serialized machine learning artifacts and exposes prediction, explainability, analytics and health services.

## 4. Technology Stack

| Layer | Technologies |
|---|---|
| Machine Learning | Python, Scikit-learn, XGBoost |
| Explainable AI | SHAP |
| Data Processing | Pandas, NumPy |
| Backend | FastAPI, Pydantic, Uvicorn |
| Frontend | React, TypeScript, Vite |
| UI and Visualization | Tailwind CSS, Recharts, Lucide |
| State Management | TanStack Query |
| Forms and Validation | React Hook Form, Zod |
| API Communication | Axios |
| Backend Testing | Pytest, HTTPX, pytest-cov |
| Frontend Testing | Vitest, React Testing Library |
| Containerization | Docker, Docker Compose |
| Reverse Proxy | Nginx |
| CI/CD | GitHub Actions, Render |
| Version Control | Git, GitHub |

## 5. Machine Learning Pipeline

The model was developed using the IBM Telco Customer Churn dataset.

| Dataset Property | Value |
|---|---:|
| Total Customers | 7,043 |
| Input Features | 19 |
| Transformed Features | 46 |
| Training Samples | 5,634 |
| Testing Samples | 1,409 |
| Train-Test Split | 80:20 |
| Churn Distribution | Approximately 26.54% |

### Model Development Workflow

1. Data cleaning and exploratory data analysis.
2. Numerical and categorical feature preprocessing.
3. Stratified train-test splitting.
4. Baseline model development.
5. Logistic Regression, Random Forest and XGBoost comparison.
6. Cross-validation and model selection.
7. Classification threshold optimization.
8. Model evaluation and probability calibration assessment.
9. SHAP-based feature importance analysis.
10. Serialization of the preprocessing and prediction pipeline.

### Cross-Validation Results

| Model | Accuracy | F1 Score | ROC-AUC |
|---|---:|---:|---:|
| Logistic Regression | 80.19% | 59.24% | 0.8461 |
| Random Forest | 78.54% | 54.03% | 0.8180 |
| XGBoost | 80.32% | 58.43% | 0.8481 |

XGBoost was selected based on its predictive discrimination and suitability for the explainability workflow.

## 6. Final Model Performance

**Model:** XGBoost

**Classification Threshold:** 0.32

| Metric | Result |
|---|---:|
| Accuracy | 76.37% |
| Precision | 53.95% |
| Recall | 74.87% |
| F1 Score | 62.71% |
| ROC-AUC | 0.8476 |
| Average Precision | 0.6646 |
| Brier Score | 0.1347 |
| Expected Calibration Error | 0.0221 |

### Confusion Matrix

| Actual / Predicted | No Churn | Churn |
|---|---:|---:|
| No Churn | 796 | 239 |
| Churn | 94 | 280 |

The optimized classification threshold prioritizes identifying more potentially churning customers rather than maximizing accuracy alone.

The resulting trade-off is increased recall at the cost of additional false-positive predictions.

## 7. Explainable AI

ChurnIQ integrates SHAP to provide transparent model predictions.

### Global Explainability

- Global feature importance rankings.
- Comparison between XGBoost gain and SHAP importance.
- Identification of influential customer attributes.

### Local Explainability

- Individual customer feature contributions.
- Positive and negative churn-risk factors.
- Baseline model output.
- Reconstructed churn probability.
- Contributions aggregated across original customer features.

SHAP explanations describe model behavior and should not be interpreted as evidence of causal relationships.

## 8. REST API Reference

All endpoints are available under `/api/v1`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Application health |
| GET | `/health/ready` | Model and service readiness |
| POST | `/predict` | Individual customer prediction |
| POST | `/predict/explain` | Prediction with SHAP explanation |
| POST | `/predict/batch` | Batch CSV prediction |
| GET | `/analytics/metrics` | Model evaluation metrics |
| GET | `/analytics/metadata` | Model metadata |
| GET | `/analytics/schema` | Input feature schema |
| GET | `/analytics/feature-importance` | Model feature importance |
| GET | `/analytics/shap-importance` | Global SHAP importance |
| GET | `/analytics/importance-comparison` | Feature importance comparison |

Interactive API documentation is available through Swagger UI at `/docs`.

## 9. Project Structure

```text
ChurnIQ/
├── .github/
│   └── workflows/
│       └── ci.yml
├── artifacts/
├── backend/
│   ├── app/
│   └── tests/
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── notebooks/
│   ├── 01_data_cleaning_eda.ipynb
│   ├── 02_model_evaluation.ipynb
│   └── 03_model_training_comparison.ipynb
├── docs/
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── requirements-prod.txt
└── README.md
```

## 10. Local Installation

### Option A — Docker (Recommended)

Prerequisites: Git, Docker and Docker Compose.

```bash
git clone https://github.com/Pravin-Rajpurohit/ChurnIQ.git
cd ChurnIQ
docker compose up --build -d
```

Open:

```text
http://localhost:8080
```

Check container health:

```bash
docker compose ps
```

Stop the application:

```bash
docker compose down
```

### Option B — Manual Development Setup

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r requirements-prod.txt
```

Start the backend:

```bash
python -m uvicorn backend.app.main:app --reload --port 8000
```

In a separate terminal:

```bash
cd frontend
npm ci
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Start the frontend:

```bash
npm run dev
```

Access the application at `http://localhost:5173`.

## 11. Testing and Quality Assurance

| Component | Automated Tests | Coverage |
|---|---:|---:|
| Backend | 144 | 95% |
| Frontend | 182 | 81.84% line coverage |
| Total | 326 | — |

Testing includes:

- Input validation and business logic.
- Prediction and explainability services.
- API endpoint integration.
- Batch processing and error handling.
- React components and application navigation.
- API communication and custom hooks.
- CSV generation and data formatting.
- Docker integration smoke tests.

### Backend Tests

Install the testing dependencies:

```bash
pip install pytest pytest-cov httpx
```

Run tests:

```bash
python -m pytest backend/tests -v --cov=backend/app --cov-branch
```

### Frontend Tests

```bash
cd frontend
npm run test
npm run test:coverage
npm run lint
npm run build
```

## 12. CI/CD Pipeline

```mermaid
flowchart TD
    A[Developer Push] --> B[GitHub Repository]
    B --> C[GitHub Actions]
    C --> D[Backend Tests]
    C --> E[Frontend Tests and Build]
    D --> F[Docker Integration Tests]
    E --> F
    F --> G{CI Checks Passed?}
    G -->|Yes| H[Render Auto Deployment]
    G -->|No| I[Deployment Blocked]
    H --> J[FastAPI Docker Service]
    H --> K[React Static Site]
```

The CI pipeline validates backend functionality, frontend quality and container integration.

Backend coverage is enforced with a minimum threshold of 90%.

Render is configured to automatically deploy changes after successful CI checks.

## 13. Engineering Highlights

- Modular backend architecture with separation of concerns.
- Serialized preprocessing and prediction pipeline.
- Centralized application configuration.
- Structured API error responses.
- Strict request validation.
- Environment-specific API configuration.
- Route-level frontend lazy loading.
- Approximately 62.6% reduction in the main JavaScript bundle size through code splitting.
- Container health checks and startup dependency management.
- Non-root backend Docker execution.
- Explicit CORS origin configuration.
- Automated quality gates and reproducible deployments.

## 14. Limitations and Future Improvements

ChurnIQ is a portfolio-grade demonstration rather than a production customer retention system.

Potential improvements include:

- Authentication and role-based access control.
- API rate limiting.
- PostgreSQL-based prediction history.
- Background processing for large batch workloads.
- Model drift and performance monitoring.
- Automated model retraining pipelines.
- Load testing and scalability evaluation.
- External validation using real-world customer data.
- Business impact measurement through retention experiments.

## 15. Project Outcome

ChurnIQ demonstrates the integration of machine learning, explainable AI, backend engineering, frontend development, automated testing, containerization and cloud deployment within a single application.

The project converts a machine learning experiment into an accessible, interactive customer intelligence platform.

## Author

**Pravin Rajpurohit**

B.Tech — Artificial Intelligence and Data Science

GitHub: https://github.com/Pravin-Rajpurohit