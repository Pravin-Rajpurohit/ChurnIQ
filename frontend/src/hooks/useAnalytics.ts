import { useQuery } from '@tanstack/react-query'

import {
  getModelMetrics,
  getModelMetadata,
  getFeatureSchema,
  getFeatureImportance,
  getShapImportance,
  getImportanceComparison,
} from '../api/analytics.api'

const ANALYTICS_STALE_TIME = 5 * 60 * 1000

export function useModelMetrics() {
  return useQuery({
    queryKey: ['analytics', 'metrics'],
    queryFn: getModelMetrics,
    staleTime: ANALYTICS_STALE_TIME,
  })
}

export function useModelMetadata() {
  return useQuery({
    queryKey: ['analytics', 'metadata'],
    queryFn: getModelMetadata,
    staleTime: ANALYTICS_STALE_TIME,
  })
}

export function useFeatureSchema() {
  return useQuery({
    queryKey: ['analytics', 'schema'],
    queryFn: getFeatureSchema,
    staleTime: ANALYTICS_STALE_TIME,
  })
}

export function useFeatureImportance() {
  return useQuery({
    queryKey: ['analytics', 'feature-importance'],
    queryFn: getFeatureImportance,
    staleTime: ANALYTICS_STALE_TIME,
  })
}

export function useShapImportance() {
  return useQuery({
    queryKey: ['analytics', 'shap-importance'],
    queryFn: getShapImportance,
    staleTime: ANALYTICS_STALE_TIME,
  })
}

export function useImportanceComparison() {
  return useQuery({
    queryKey: ['analytics', 'importance-comparison'],
    queryFn: getImportanceComparison,
    staleTime: ANALYTICS_STALE_TIME,
  })
}