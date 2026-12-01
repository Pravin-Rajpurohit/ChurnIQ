import { describe, it, expect, vi } from 'vitest'

import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react'

import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'

import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'

import PredictionPage from '../../pages/PredictionPage'
import ExplainabilityPage from '../../pages/ExplainabilityPage'
import BatchPredictionPage from '../../pages/BatchPredictionPage'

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

vi.mock('../../components/charts/ShapContributionChart', () => ({
  default: () => <div>SHAP Chart</div>,
}))

vi.mock('../../components/charts/RiskDistributionChart', () => ({
  default: () => <div>Risk Distribution Chart</div>,
}))

function renderPage(page: ReactNode) {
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

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        {page}
      </MemoryRouter>
    </QueryClientProvider>,
  )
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

const explanationResponse: ExplanationResponse = {
  prediction: predictionResponse,
  base_value: -0.5,
  model_output: -0.114,
  reconstructed_probability: 0.471413,
  explanation_unit: 'log_odds',

  feature_contributions: [
    {
      feature: 'Contract',
      feature_value: 'Month-to-month',
      shap_value: 0.65,
      absolute_impact: 0.65,
      impact_direction: 'Increases Risk',
    },
    {
      feature: 'tenure',
      feature_value: 24,
      shap_value: -0.264,
      absolute_impact: 0.264,
      impact_direction: 'Decreases Risk',
    },
  ],
}

const batchResponse: BatchPredictionResponse = {
  filename: 'customers.csv',

  summary: {
    total_customers: 2,
    successful_predictions: 1,
    failed_predictions: 1,
    predicted_churn: 1,
    predicted_no_churn: 0,
    predicted_churn_rate: 1,
    average_churn_probability: 0.471413,
    risk_distribution: {
      Low: 0,
      Medium: 0,
      High: 1,
      'Very High': 0,
    },
  },

  predictions: [
    {
      row_number: 1,
      customer_id: 'CUST-001',
      prediction: predictionResponse,
    },
  ],

  validation_errors: [
    {
      row_number: 2,
      customer_id: 'CUST-002',
      errors: ['Invalid tenure'],
    },
  ],
}

describe('PredictionPage Integration', () => {
  it('renders the customer prediction form', () => {
    renderPage(<PredictionPage />)

    expect(
      screen.getByRole('button', {
        name: 'Predict Customer Churn',
      }),
    ).toBeInTheDocument()

    expect(predictCustomer).not.toHaveBeenCalled()
  })

  it('submits customer data and displays prediction', async () => {
    vi.mocked(predictCustomer).mockResolvedValue(
      predictionResponse,
    )

    renderPage(<PredictionPage />)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Predict Customer Churn',
      }),
    )

    expect(
      await screen.findByText('High Risk'),
    ).toBeInTheDocument()

    expect(
      vi.mocked(predictCustomer).mock.calls[0][0],
    ).toEqual(defaultCustomerValues)

    expect(predictCustomer).toHaveBeenCalledTimes(1)
  })

  it('displays prediction errors', async () => {
    vi.mocked(predictCustomer).mockRejectedValue(
      new Error('Prediction service unavailable'),
    )

    renderPage(<PredictionPage />)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Predict Customer Churn',
      }),
    )

    expect(
      await screen.findByText('Something went wrong'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Try Again',
      }),
    ).toBeInTheDocument()
  })

  it('retries a failed prediction successfully', async () => {
    vi.mocked(predictCustomer)
      .mockRejectedValueOnce(
        new Error('Temporary failure'),
      )
      .mockResolvedValueOnce(predictionResponse)

    renderPage(<PredictionPage />)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Predict Customer Churn',
      }),
    )

    const retryButton = await screen.findByRole(
      'button',
      { name: 'Try Again' },
    )

    fireEvent.click(retryButton)

    expect(
      await screen.findByText('High Risk'),
    ).toBeInTheDocument()

    expect(predictCustomer).toHaveBeenCalledTimes(2)
  })
})

describe('ExplainabilityPage Integration', () => {
  it('renders the explanation form', () => {
    renderPage(<ExplainabilityPage />)

    expect(
      screen.getByRole('button', {
        name: 'Generate SHAP Explanation',
      }),
    ).toBeInTheDocument()

    expect(explainPrediction).not.toHaveBeenCalled()
  })

  it('generates and displays SHAP explanation', async () => {
    vi.mocked(explainPrediction).mockResolvedValue(
      explanationResponse,
    )

    renderPage(<ExplainabilityPage />)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Generate SHAP Explanation',
      }),
    )

    expect(
      await screen.findByText('SHAP Chart'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('High Risk'),
    ).toBeInTheDocument()

    expect(
      vi.mocked(explainPrediction).mock.calls[0][0],
    ).toEqual(defaultCustomerValues)
  })

  it('displays explanation failures', async () => {
    vi.mocked(explainPrediction).mockRejectedValue(
      new Error('Explanation unavailable'),
    )

    renderPage(<ExplainabilityPage />)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Generate SHAP Explanation',
      }),
    )

    expect(
      await screen.findByText('Something went wrong'),
    ).toBeInTheDocument()
  })
})

describe('BatchPredictionPage Integration', () => {
  function uploadFile(container: HTMLElement) {
    const file = new File(
      ['customerID,tenure\nCUST-001,24'],
      'customers.csv',
      { type: 'text/csv' },
    )

    const input = container.querySelector(
      'input[type="file"]',
    )

    if (!input) {
      throw new Error('File input not found')
    }

    fireEvent.change(input, {
      target: {
        files: [file],
      },
    })

    return file
  }

  it('disables batch prediction without a CSV file', () => {
    renderPage(<BatchPredictionPage />)

    expect(
      screen.getByRole('button', {
        name: 'Run Batch Prediction',
      }),
    ).toBeDisabled()
  })

  it('processes CSV and displays prediction results', async () => {
    vi.mocked(predictBatch).mockResolvedValue(
      batchResponse,
    )

    const { container } = renderPage(
      <BatchPredictionPage />,
    )

    const file = uploadFile(container)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Run Batch Prediction',
      }),
    )

    expect(
      await screen.findByText('CUST-001'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('CUST-002'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Invalid tenure'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Risk Distribution Chart'),
    ).toBeInTheDocument()

    expect(
      vi.mocked(predictBatch).mock.calls[0][0],
    ).toEqual(file)
  })

  it('displays batch processing failures', async () => {
    vi.mocked(predictBatch).mockRejectedValue(
      new Error('Batch processing failed'),
    )

    const { container } = renderPage(
      <BatchPredictionPage />,
    )

    uploadFile(container)

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Run Batch Prediction',
      }),
    )

    await waitFor(() => {
      expect(
        screen.getByText('Something went wrong'),
      ).toBeInTheDocument()
    })
  })
})
