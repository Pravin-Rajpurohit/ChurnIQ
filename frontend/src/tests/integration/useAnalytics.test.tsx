import { describe, it, expect, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import type { ReactNode } from 'react'

import {
  useModelMetrics,
  useModelMetadata,
  useFeatureSchema,
  useFeatureImportance,
  useShapImportance,
  useImportanceComparison,
} from '../../hooks/useAnalytics'

import { apiClient } from '../../api/client'

vi.mock('../../api/client', () => ({
  apiClient: {
    get: vi.fn(),
  },
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  })

  return function Wrapper({
    children,
  }: {
    children: ReactNode
  }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    )
  }
}

const analyticsHooks = [
  {
    name: 'model metrics',
    hook: useModelMetrics,
    endpoint: '/analytics/metrics',
  },
  {
    name: 'model metadata',
    hook: useModelMetadata,
    endpoint: '/analytics/metadata',
  },
  {
    name: 'feature schema',
    hook: useFeatureSchema,
    endpoint: '/analytics/schema',
  },
  {
    name: 'feature importance',
    hook: useFeatureImportance,
    endpoint: '/analytics/feature-importance',
  },
  {
    name: 'SHAP importance',
    hook: useShapImportance,
    endpoint: '/analytics/shap-importance',
  },
  {
    name: 'importance comparison',
    hook: useImportanceComparison,
    endpoint: '/analytics/importance-comparison',
  },
]

describe('Analytics Hooks', () => {
  it.each(analyticsHooks)(
    'successfully fetches $name',
    async ({ hook, endpoint }) => {
      const response = {
        source: 'test',
        records: [],
      }

      vi.mocked(apiClient.get).mockResolvedValue({
        data: response,
      })

      const { result } = renderHook(
        () => hook(),
        { wrapper: createWrapper() },
      )

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(result.current.data).toEqual(response)

      expect(apiClient.get).toHaveBeenCalledWith(
        endpoint,
      )
    },
  )

  it.each(analyticsHooks)(
    'handles $name request failures',
    async ({ hook }) => {
      vi.mocked(apiClient.get).mockRejectedValue(
        new Error('Analytics unavailable'),
      )

      const { result } = renderHook(
        () => hook(),
        { wrapper: createWrapper() },
      )

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })

      expect(result.current.error?.message).toBe(
        'Analytics unavailable',
      )
    },
  )

  it('shares cached metrics between subscribers', async () => {
    const response = {
      Model: 'XGBoost',
      Accuracy: 0.7637,
    }

    vi.mocked(apiClient.get).mockResolvedValue({
      data: response,
    })

    const wrapper = createWrapper()

    const first = renderHook(
      () => useModelMetrics(),
      { wrapper },
    )

    await waitFor(() => {
      expect(first.result.current.isSuccess).toBe(true)
    })

    const second = renderHook(
      () => useModelMetrics(),
      { wrapper },
    )

    await waitFor(() => {
      expect(second.result.current.isSuccess).toBe(true)
    })

    expect(second.result.current.data).toEqual(response)

    expect(apiClient.get).toHaveBeenCalledTimes(1)
  })
})