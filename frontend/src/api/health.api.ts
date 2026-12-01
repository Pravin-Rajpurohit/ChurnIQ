import { apiClient } from './client'

import type {
  HealthResponse,
  ReadinessResponse,
} from '../types/health.types'

export async function getHealth(): Promise<HealthResponse> {
  const response = await apiClient.get<HealthResponse>(
    '/health',
  )

  return response.data
}

export async function getReadiness(): Promise<ReadinessResponse> {
  const response = await apiClient.get<ReadinessResponse>(
    '/health/ready',
  )

  return response.data
}