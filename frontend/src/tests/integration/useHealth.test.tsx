import { describe, it, expect, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import type { ReactNode } from 'react'

import {
  useHealth,
  useReadiness,
} from '../../hooks/useHealth'

import {
  getHealth,
  getReadiness,
} from '../../api/health.api'

vi.mock('../../api/health.api', () => ({
  getHealth: vi.fn(),
  getReadiness: vi.fn(),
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

describe('useHealth', () => {
  it('fetches backend health status', async () => {
    const response = {
      status: 'healthy',
      application: 'Customer Churn Prediction API',
      version: '1.0.0',
      environment: 'development',
    }

    vi.mocked(getHealth).mockResolvedValue(response)

    const { result } = renderHook(
      () => useHealth(),
      { wrapper: createWrapper() },
    )

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(response)
  })

  it('handles unavailable backend', async () => {
    vi.mocked(getHealth).mockRejectedValue(
      new Error('Backend unavailable'),
    )

    const { result } = renderHook(
      () => useHealth(),
      { wrapper: createWrapper() },
    )

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error?.message).toBe(
      'Backend unavailable',
    )

    expect(getHealth).toHaveBeenCalledTimes(1)
  })
})

describe('useReadiness', () => {
  it('fetches model readiness status', async () => {
    const response = {
      status: 'ready',
      model_loaded: true,
      explanation_initialized: true,
      analytics_initialized: true,
      model_name: 'XGBoost',
      model_version: '1.0.0',
      classification_threshold: 0.32,
    }

    vi.mocked(getReadiness).mockResolvedValue(response)

    const { result } = renderHook(
      () => useReadiness(),
      { wrapper: createWrapper() },
    )

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(response)
  })

  it('handles readiness failures', async () => {
    vi.mocked(getReadiness).mockRejectedValue(
      new Error('Model not ready'),
    )

    const { result } = renderHook(
      () => useReadiness(),
      { wrapper: createWrapper() },
    )

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error?.message).toBe(
      'Model not ready',
    )
  })
})