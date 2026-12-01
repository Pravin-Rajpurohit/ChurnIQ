import { apiClient } from './client'

import type {
  CustomerInput,
  PredictionResponse,
  ExplanationResponse,
  BatchPredictionResponse,
} from '../types/prediction.types'

// Single customer prediction

export async function predictCustomer(
  customer: CustomerInput,
): Promise<PredictionResponse> {
  const response = await apiClient.post<PredictionResponse>(
    '/predict',
    customer,
  )

  return response.data
}

// SHAP-based explanation

export async function explainPrediction(
  customer: CustomerInput,
): Promise<ExplanationResponse> {
  const response = await apiClient.post<ExplanationResponse>(
    '/predict/explain',
    customer,
  )

  return response.data
}

// Batch CSV prediction

export async function predictBatch(
  file: File,
): Promise<BatchPredictionResponse> {
  const formData = new FormData()

  formData.append('file', file)

  const response = await apiClient.post<BatchPredictionResponse>(
    '/predict/batch',
    formData,
    {
      timeout: 120000,
    },
  )

  return response.data
}