import { apiClient } from './client'

import type {
  ModelMetrics,
  ModelMetadata,
  FeatureSchema,
  FeatureImportanceResponse,
  ShapImportanceResponse,
  ImportanceComparisonResponse,
} from '../types/analytics.types'

export async function getModelMetrics(): Promise<ModelMetrics> {
  const response = await apiClient.get<ModelMetrics>(
    '/analytics/metrics',
  )

  return response.data
}

export async function getModelMetadata(): Promise<ModelMetadata> {
  const response = await apiClient.get<ModelMetadata>(
    '/analytics/metadata',
  )

  return response.data
}

export async function getFeatureSchema(): Promise<FeatureSchema> {
  const response = await apiClient.get<FeatureSchema>(
    '/analytics/schema',
  )

  return response.data
}

export async function getFeatureImportance(): Promise<FeatureImportanceResponse> {
  const response =
    await apiClient.get<FeatureImportanceResponse>(
      '/analytics/feature-importance',
    )

  return response.data
}

export async function getShapImportance(): Promise<ShapImportanceResponse> {
  const response =
    await apiClient.get<ShapImportanceResponse>(
      '/analytics/shap-importance',
    )

  return response.data
}

export async function getImportanceComparison(): Promise<ImportanceComparisonResponse> {
  const response =
    await apiClient.get<ImportanceComparisonResponse>(
      '/analytics/importance-comparison',
    )

  return response.data
}