// Reusable categorical types

export type YesNo = 'Yes' | 'No'

export type InternetDependentService =
  | 'Yes'
  | 'No'
  | 'No internet service'

export type RiskLevel =
  | 'Low'
  | 'Medium'
  | 'High'
  | 'Very High'

// Customer input

export interface CustomerInput {
  gender: 'Male' | 'Female'
  SeniorCitizen: 0 | 1
  Partner: YesNo
  Dependents: YesNo

  tenure: number

  PhoneService: YesNo
  MultipleLines: 'Yes' | 'No' | 'No phone service'

  InternetService: 'DSL' | 'Fiber optic' | 'No'

  OnlineSecurity: InternetDependentService
  OnlineBackup: InternetDependentService
  DeviceProtection: InternetDependentService
  TechSupport: InternetDependentService
  StreamingTV: InternetDependentService
  StreamingMovies: InternetDependentService

  Contract: 'Month-to-month' | 'One year' | 'Two year'
  PaperlessBilling: YesNo

  PaymentMethod:
    | 'Electronic check'
    | 'Mailed check'
    | 'Bank transfer (automatic)'
    | 'Credit card (automatic)'

  MonthlyCharges: number
  TotalCharges: number
}

// Single prediction response

export interface PredictionResponse {
  churn_probability: number
  classification_threshold: number
  prediction: 0 | 1
  prediction_label: 'Churn' | 'No Churn'
  risk_level: RiskLevel
  model_name: string
  model_version: string
}

// SHAP explainability

export type ImpactDirection =
  | 'Increases Risk'
  | 'Decreases Risk'
  | 'Neutral'

export interface FeatureContribution {
  feature: string
  feature_value: unknown
  shap_value: number
  absolute_impact: number
  impact_direction: ImpactDirection
}

export interface ExplanationResponse {
  prediction: PredictionResponse
  base_value: number
  model_output: number
  reconstructed_probability: number
  explanation_unit: 'log_odds'
  feature_contributions: FeatureContribution[]
}

// Batch prediction

export interface BatchPredictionItem {
  row_number: number
  customer_id?: string | null
  prediction: PredictionResponse
}

export interface BatchValidationError {
  row_number: number
  customer_id?: string | null
  errors: string[]
}

export interface BatchSummary {
  total_customers: number
  successful_predictions: number
  failed_predictions: number
  predicted_churn: number
  predicted_no_churn: number
  predicted_churn_rate: number
  average_churn_probability: number
  risk_distribution: Record<string, number>
}

export interface BatchPredictionResponse {
  filename: string
  summary: BatchSummary
  predictions: BatchPredictionItem[]
  validation_errors: BatchValidationError[]
}