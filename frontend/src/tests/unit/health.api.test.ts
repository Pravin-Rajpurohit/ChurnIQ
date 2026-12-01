import { describe, it, expect, vi } from 'vitest'

import { apiClient } from '../../api/client'

import {
  getHealth,
  getReadiness,
} from '../../api/health.api'

vi.mock('../../api/client', () => ({
  apiClient: {
    get: vi.fn(),
  },
}))

describe('Health API', () => {
  it('fetches application health status', async () => {
    const response = {
      status: 'healthy',
      application: 'Customer Churn Prediction API',
      version: '1.0.0',
      environment: 'development',
    }

    vi.mocked(apiClient.get).mockResolvedValue({
      data: response,
    })

    const result = await getHealth()

    expect(apiClient.get).toHaveBeenCalledWith('/health')

    expect(result).toEqual(response)
  })

  it('fetches application readiness status', async () => {
    const response = {
      status: 'ready',
      model_loaded: true,
      explanation_initialized: true,
      analytics_initialized: true,
      model_name: 'XGBoost',
      model_version: '1.0.0',
      classification_threshold: 0.32,
    }

    vi.mocked(apiClient.get).mockResolvedValue({
      data: response,
    })

    const result = await getReadiness()

    expect(apiClient.get).toHaveBeenCalledWith('/health/ready')

    expect(result).toEqual(response)
  })

  it('propagates health check failures', async () => {
    vi.mocked(apiClient.get).mockRejectedValue(
      new Error('Backend unavailable'),
    )

    await expect(
      getHealth(),
    ).rejects.toThrow('Backend unavailable')
  })

  it('propagates readiness check failures', async () => {
    vi.mocked(apiClient.get).mockRejectedValue(
      new Error('Model not ready'),
    )

    await expect(
      getReadiness(),
    ).rejects.toThrow('Model not ready')
  })
})