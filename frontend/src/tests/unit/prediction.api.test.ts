import { describe, it, expect, vi } from 'vitest'

import { apiClient } from '../../api/client'

import {
  predictCustomer,
  explainPrediction,
  predictBatch,
} from '../../api/prediction.api'

import { defaultCustomerValues } from '../../features/prediction/customer.defaults'

vi.mock('../../api/client', () => ({
  apiClient: {
    post: vi.fn(),
  },
}))

const predictionResponse = {
  churn_probability: 0.471413,
  classification_threshold: 0.32,
  prediction: 1,
  prediction_label: 'Churn',
  risk_level: 'High',
  model_name: 'XGBoost',
  model_version: '1.0.0',
}

describe('Prediction API', () => {
  it('sends customer data to the prediction endpoint', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: predictionResponse,
    })

    const result = await predictCustomer(defaultCustomerValues)

    expect(apiClient.post).toHaveBeenCalledWith(
      '/predict',
      defaultCustomerValues,
    )

    expect(result).toEqual(predictionResponse)
  })

  it('sends customer data to the explanation endpoint', async () => {
    const response = {
      prediction: predictionResponse,
      base_value: -0.5,
      model_output: -0.114,
      reconstructed_probability: 0.471413,
      explanation_unit: 'log_odds',
      feature_contributions: [],
    }

    vi.mocked(apiClient.post).mockResolvedValue({
      data: response,
    })

    const result = await explainPrediction(defaultCustomerValues)

    expect(apiClient.post).toHaveBeenCalledWith(
      '/predict/explain',
      defaultCustomerValues,
    )

    expect(result).toEqual(response)
  })

  it('uploads CSV files using FormData', async () => {
    const file = new File(
      ['customerID,tenure\nCUST-001,24'],
      'customers.csv',
      { type: 'text/csv' },
    )

    const response = {
      filename: 'customers.csv',
      predictions: [],
      validation_errors: [],
      summary: {
        total_customers: 1,
        successful_predictions: 0,
        failed_predictions: 1,
        predicted_churn: 0,
        predicted_no_churn: 0,
        predicted_churn_rate: 0,
        average_churn_probability: 0,
        risk_distribution: {},
      },
    }

    vi.mocked(apiClient.post).mockResolvedValue({
      data: response,
    })

    const result = await predictBatch(file)

    expect(apiClient.post).toHaveBeenCalledWith(
      '/predict/batch',
      expect.any(FormData),
      { timeout: 120000 },
    )

    const formData = vi.mocked(apiClient.post)
      .mock.calls[0][1] as FormData

    expect(formData.get('file')).toEqual(file)

    expect(result).toEqual(response)
  })

  it('propagates prediction request failures', async () => {
    vi.mocked(apiClient.post).mockRejectedValue(
      new Error('Prediction failed'),
    )

    await expect(
      predictCustomer(defaultCustomerValues),
    ).rejects.toThrow('Prediction failed')
  })

  it('propagates explanation request failures', async () => {
    vi.mocked(apiClient.post).mockRejectedValue(
      new Error('Explanation failed'),
    )

    await expect(
      explainPrediction(defaultCustomerValues),
    ).rejects.toThrow('Explanation failed')
  })

  it('propagates batch request failures', async () => {
    vi.mocked(apiClient.post).mockRejectedValue(
      new Error('Batch prediction failed'),
    )

    const file = new File(['test'], 'customers.csv')

    await expect(
      predictBatch(file),
    ).rejects.toThrow('Batch prediction failed')
  })
})