import { describe, it, expect, vi } from 'vitest'

import { apiClient } from '../../api/client'

import {
  getModelMetrics,
  getModelMetadata,
  getFeatureSchema,
  getFeatureImportance,
  getShapImportance,
  getImportanceComparison,
} from '../../api/analytics.api'

vi.mock('../../api/client', () => ({
  apiClient: {
    get: vi.fn(),
  },
}))

const endpoints = [
  {
    name: 'model metrics',
    endpoint: '/analytics/metrics',
    request: getModelMetrics,
  },
  {
    name: 'model metadata',
    endpoint: '/analytics/metadata',
    request: getModelMetadata,
  },
  {
    name: 'feature schema',
    endpoint: '/analytics/schema',
    request: getFeatureSchema,
  },
  {
    name: 'feature importance',
    endpoint: '/analytics/feature-importance',
    request: getFeatureImportance,
  },
  {
    name: 'SHAP importance',
    endpoint: '/analytics/shap-importance',
    request: getShapImportance,
  },
  {
    name: 'importance comparison',
    endpoint: '/analytics/importance-comparison',
    request: getImportanceComparison,
  },
]

describe('Analytics API', () => {
  it.each(endpoints)(
    'fetches $name from the correct endpoint',
    async ({ endpoint, request }) => {
      const response = {
        source: 'test',
        records: [],
      }

      vi.mocked(apiClient.get).mockResolvedValue({
        data: response,
      })

      const result = await request()

      expect(apiClient.get).toHaveBeenCalledWith(endpoint)

      expect(result).toEqual(response)
    },
  )

  it.each(endpoints)(
    'propagates $name request failures',
    async ({ request }) => {
      vi.mocked(apiClient.get).mockRejectedValue(
        new Error('Analytics request failed'),
      )

      await expect(
        request(),
      ).rejects.toThrow('Analytics request failed')
    },
  )
})