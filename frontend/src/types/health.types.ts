export interface HealthResponse {
  status: string
  application: string
  version: string
  environment: string
}

export interface ReadinessResponse {
  status: string
  model_loaded: boolean
  explanation_initialized: boolean
  analytics_initialized: boolean
  model_name: string
  model_version: string
  classification_threshold: number
}