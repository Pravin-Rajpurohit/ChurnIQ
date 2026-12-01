import { describe, it, expect, vi } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import type { ReactNode } from 'react'

import {
  usePredictCustomer,
  useExplainPrediction,
  useBatchPrediction,
} from '../../hooks/usePrediction'

import {
  predictCustomer,
  explainPrediction,
  predictBatch,
} from '../../api/prediction.api'

import { defaultCustomerValues } from '../../features/prediction/customer.defaults'

import type {
  PredictionResponse,
  ExplanationResponse,
  BatchPredictionResponse,
} from '../../types/prediction.types'

vi.mock('../../api/prediction.api', () => ({
  predictCustomer: vi.fn(),
  explainPrediction: vi.fn(),
  predictBatch: vi.fn(),
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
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

const predictionResponse: PredictionResponse = {
  churn_probability: 0.471413,
  classification_threshold: 0.32,
  prediction: 1,
  prediction_label: 'Churn',
  risk_level: 'High',
  model_name: 'XGBoost',
  model_version: '1.0.0',
}

describe('usePredictCustomer', () => {
  it('starts in idle state', () => {
    const { result } = renderHook(
      () => usePredictCustomer(),
      { wrapper: createWrapper() },
    )

    expect(result.current.isIdle).toBe(true)
    expect(result.current.data).toBeUndefined()
  })

  it('successfully predicts customer churn', async () => {
    vi.mocked(predictCustomer).mockResolvedValue(
      predictionResponse,
    )

    const { result } = renderHook(
      () => usePredictCustomer(),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate(defaultCustomerValues)
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(
      predictionResponse,
    )

    expect(predictCustomer).toHaveBeenCalledTimes(1)

    expect(
      vi.mocked(predictCustomer).mock.calls[0][0],
    ).toEqual(defaultCustomerValues)
  })

  it('handles prediction failures', async () => {
    vi.mocked(predictCustomer).mockRejectedValue(
      new Error('Prediction failed'),
    )

    const { result } = renderHook(
      () => usePredictCustomer(),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate(defaultCustomerValues)
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error?.message).toBe(
      'Prediction failed',
    )

    expect(predictCustomer).toHaveBeenCalledTimes(1)
  })

  it('resets prediction state', async () => {
    vi.mocked(predictCustomer).mockResolvedValue(
      predictionResponse,
    )

    const { result } = renderHook(
      () => usePredictCustomer(),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate(defaultCustomerValues)
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    act(() => {
      result.current.reset()
    })

    await waitFor(() => {
      expect(result.current.isIdle).toBe(true)
    })

    expect(result.current.data).toBeUndefined()
  })
})

describe('useExplainPrediction', () => {
  it('successfully generates SHAP explanation', async () => {
    const response: ExplanationResponse = {
      prediction: predictionResponse,
      base_value: -0.5,
      model_output: -0.114,
      reconstructed_probability: 0.471413,
      explanation_unit: 'log_odds',
      feature_contributions: [],
    }

    vi.mocked(explainPrediction).mockResolvedValue(
      response,
    )

    const { result } = renderHook(
      () => useExplainPrediction(),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate(defaultCustomerValues)
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(response)
  })

  it('handles explanation failures', async () => {
    vi.mocked(explainPrediction).mockRejectedValue(
      new Error('Explanation failed'),
    )

    const { result } = renderHook(
      () => useExplainPrediction(),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate(defaultCustomerValues)
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error?.message).toBe(
      'Explanation failed',
    )
  })
})

describe('useBatchPrediction', () => {
  const file = new File(
    ['customerID,tenure\nCUST-001,24'],
    'customers.csv',
    { type: 'text/csv' },
  )

  it('successfully processes batch predictions', async () => {
    const response: BatchPredictionResponse = {
      filename: 'customers.csv',

      summary: {
        total_customers: 1,
        successful_predictions: 1,
        failed_predictions: 0,
        predicted_churn: 1,
        predicted_no_churn: 0,
        predicted_churn_rate: 1,
        average_churn_probability: 0.471413,
        risk_distribution: {
          High: 1,
        },
      },

      predictions: [
        {
          row_number: 1,
          customer_id: 'CUST-001',
          prediction: predictionResponse,
        },
      ],

      validation_errors: [],
    }

    vi.mocked(predictBatch).mockResolvedValue(response)

    const { result } = renderHook(
      () => useBatchPrediction(),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate(file)
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(response)

    expect(
      vi.mocked(predictBatch).mock.calls[0][0],
    ).toEqual(file)
  })

  it('handles batch prediction failures', async () => {
    vi.mocked(predictBatch).mockRejectedValue(
      new Error('Batch failed'),
    )

    const { result } = renderHook(
      () => useBatchPrediction(),
      { wrapper: createWrapper() },
    )

    act(() => {
      result.current.mutate(file)
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.error?.message).toBe(
      'Batch failed',
    )
  })
})