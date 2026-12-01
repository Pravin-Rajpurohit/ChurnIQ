import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, configure } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'

import App from '../../App'
import { apiClient } from '../../api/client'

configure({
  asyncUtilTimeout: 5000,
})

vi.mock('../../api/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

vi.mock('recharts', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('recharts')>()


  return {
    ...actual,
    ResponsiveContainer: ({
      children,
    }: {
      children: ReactNode
    }) => (
      <div style={{ width: 800, height: 400 }}>
        {children}
      </div>
    ),
  }
})

const metrics = {
  Model: 'XGBoost',
  Threshold: 0.32,
  Accuracy: 0.763662,
  Precision: 0.539499,
  Recall: 0.748663,
  'F1 Score': 0.627099,
  'ROC-AUC': 0.847629,
  'Average Precision': 0.664579,
  brier_score: 0.134730,
  log_loss: 0.413269,
  brier_skill_score: 0.309002,
  expected_calibration_error: 0.022098,
  confusion_matrix: [
    [796, 239],
    [94, 280],
  ],
}

const metadata = {
  model_name: 'XGBoost',
  model_version: '1.0.0',
  classification_threshold: 0.32,
  threshold: 0.32,
  positive_class: 1,
  negative_class: 0,
  target_name: 'ChurnFlag',
  original_feature_count: 19,
  transformed_feature_count: 46,
  training_samples: 5634,
  testing_samples: 1409,
  calibration_method: 'none',
  created_at: '2026-11-30T10:15:44Z',
  library_versions: {
    scikit_learn: '1.9.1',
    xgboost: '3.4.1',
  },
}

const importanceRecords = [
  {
    Feature: 'num__tenure',
    Importance: 0.35,
    'Cumulative Importance': 0.35,
    'Mean Absolute SHAP': 0.42,
    'Gain Rank': 1,
    'SHAP Rank': 1,
  },
  {
    Feature: 'num__MonthlyCharges',
    Importance: 0.25,
    'Cumulative Importance': 0.60,
    'Mean Absolute SHAP': 0.30,
    'Gain Rank': 2,
    'SHAP Rank': 2,
  },
]

function mockApiResponses() {
  vi.mocked(apiClient.get).mockImplementation(
    async (url) => {
      switch (url) {
        case '/health':
          return {
            data: {
              status: 'healthy',
              application: 'Customer Churn Prediction API',
              version: '1.0.0',
              environment: 'development',
            },
          }

        case '/health/ready':
          return {
            data: {
              status: 'ready',
              model_loaded: true,
              explanation_initialized: true,
              analytics_initialized: true,
              model_name: 'XGBoost',
              model_version: '1.0.0',
              classification_threshold: 0.32,
            },
          }

        case '/analytics/metrics':
          return { data: metrics }

        case '/analytics/metadata':
          return { data: metadata }

        case '/analytics/feature-importance':
        case '/analytics/shap-importance':
        case '/analytics/importance-comparison':
          return {
            data: {
              source: 'test',
              total_records: importanceRecords.length,
              columns: Object.keys(importanceRecords[0]),
              records: importanceRecords,
            },
          }

        default:
          throw new Error(`Unexpected endpoint: ${url}`)
      }
    },
  )
}

function renderApplication(path = '/') {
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
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('Dashboard Integration', () => {
  it('displays model accuracy', async () => {
    mockApiResponses()
    renderApplication()

    expect(
      await screen.findByText('76.37%'),
    ).toBeInTheDocument()
  })

  it('displays model recall', async () => {
    mockApiResponses()
    renderApplication()

    expect(
      await screen.findByText('74.87%'),
    ).toBeInTheDocument()
  })

  it('displays model ROC-AUC', async () => {
    mockApiResponses()
    renderApplication()

    expect(
      await screen.findByText('84.76%'),
    ).toBeInTheDocument()
  })

  it('displays model F1 score', async () => {
    mockApiResponses()
    renderApplication()

    expect(
      await screen.findByText('62.71%'),
    ).toBeInTheDocument()
  })

  it('handles unavailable model metrics', async () => {
    mockApiResponses()

    vi.mocked(apiClient.get).mockImplementation(
      async () => {
        throw new Error('Backend unavailable')
      },
    )

    renderApplication()

    const errors = await screen.findAllByText(
      'Something went wrong',
    )

    expect(errors.length).toBeGreaterThan(0)
  })
})

describe('Application Navigation', () => {
  it('navigates to customer prediction', async () => {
    mockApiResponses()
    renderApplication()

    fireEvent.click(
      await screen.findByRole('link', {
        name: /Customer Prediction/i,
      }),
    )

    expect(
      await screen.findByRole('button', {
        name: 'Predict Customer Churn',
      }),
    ).toBeInTheDocument()
  })

  it('navigates to AI explainability', async () => {
    mockApiResponses()
    renderApplication()

    fireEvent.click(
      await screen.findByRole('link', {
        name: /AI Explainability/i,
      }),
    )

    expect(
      await screen.findByRole('button', {
        name: 'Generate SHAP Explanation',
      }),
    ).toBeInTheDocument()
  })

  it('navigates to batch prediction', async () => {
    mockApiResponses()
    renderApplication()

    fireEvent.click(
      await screen.findByRole('link', {
        name: /Batch Prediction/i,
      }),
    )

    expect(
      await screen.findByRole('button', {
        name: 'Run Batch Prediction',
      }),
    ).toBeInTheDocument()
  })

  it('supports direct prediction route access', async () => {
    mockApiResponses()
    renderApplication('/predict')

    expect(
      await screen.findByRole('button', {
        name: 'Predict Customer Churn',
      }),
    ).toBeInTheDocument()
  })

  it('supports direct explainability route access', async () => {
    mockApiResponses()
    renderApplication('/explain')

    expect(
      await screen.findByRole('button', {
        name: 'Generate SHAP Explanation',
      }),
    ).toBeInTheDocument()
  })

  it('supports direct batch route access', async () => {
    mockApiResponses()
    renderApplication('/batch')

    expect(
      await screen.findByRole('button', {
        name: 'Run Batch Prediction',
      }),
    ).toBeInTheDocument()
  })
})