import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import BatchResultsTable from '../../features/batch/BatchResultsTable'

import type {
  BatchPredictionItem,
  RiskLevel,
} from '../../types/prediction.types'

function createPrediction(
  row: number,
  customerId: string,
  probability: number,
  riskLevel: RiskLevel,
): BatchPredictionItem {
  const prediction = probability >= 0.32 ? 1 : 0

  return {
    row_number: row,
    customer_id: customerId,

    prediction: {
      churn_probability: probability,
      classification_threshold: 0.32,
      prediction,
      prediction_label:
        prediction === 1 ? 'Churn' : 'No Churn',
      risk_level: riskLevel,
      model_name: 'XGBoost',
      model_version: '1.0.0',
    },
  }
}

const predictions = [
  createPrediction(1, 'CUST-001', 0.85, 'Very High'),
  createPrediction(2, 'CUST-002', 0.47, 'High'),
  createPrediction(3, 'CUST-003', 0.08, 'Low'),
  createPrediction(4, 'CUST-004', 0.25, 'Medium'),
]

describe('BatchResultsTable Integration', () => {
  it('renders all customer predictions', () => {
    render(
      <BatchResultsTable predictions={predictions} />,
    )

    expect(screen.getByText('CUST-001')).toBeInTheDocument()
    expect(screen.getByText('CUST-004')).toBeInTheDocument()

    expect(
      screen.getByText('4 matching records'),
    ).toBeInTheDocument()
  })

  it('searches by customer ID', async () => {
    const user = userEvent.setup()

    render(
      <BatchResultsTable predictions={predictions} />,
    )

    await user.type(
      screen.getByRole('searchbox', {
        name: 'Search customers',
      }),
      'CUST-002',
    )

    expect(screen.getByText('CUST-002')).toBeInTheDocument()

    expect(
      screen.queryByText('CUST-001'),
    ).not.toBeInTheDocument()
  })

  it('filters by risk level', async () => {
    const user = userEvent.setup()

    render(
      <BatchResultsTable predictions={predictions} />,
    )

    await user.selectOptions(
      screen.getByLabelText('Filter by risk level'),
      'Low',
    )

    expect(screen.getByText('CUST-003')).toBeInTheDocument()

    expect(
      screen.queryByText('CUST-001'),
    ).not.toBeInTheDocument()
  })

  it('filters by churn classification', async () => {
    const user = userEvent.setup()

    render(
      <BatchResultsTable predictions={predictions} />,
    )

    await user.selectOptions(
      screen.getByLabelText('Filter by prediction'),
      'Churn',
    )

    expect(
      screen.getByText('2 matching records'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('CUST-003'),
    ).not.toBeInTheDocument()
  })

  it('sorts highest probability first by default', () => {
    render(
      <BatchResultsTable predictions={predictions} />,
    )

    const rows = screen.getAllByRole('row')

    expect(
      within(rows[1]).getByText('CUST-001'),
    ).toBeInTheDocument()
  })

  it('supports ascending probability sorting', async () => {
    const user = userEvent.setup()

    render(
      <BatchResultsTable predictions={predictions} />,
    )

    await user.selectOptions(
      screen.getByLabelText('Sort by probability'),
      'asc',
    )

    const rows = screen.getAllByRole('row')

    expect(
      within(rows[1]).getByText('CUST-003'),
    ).toBeInTheDocument()
  })

  it('clears active filters', async () => {
    const user = userEvent.setup()

    render(
      <BatchResultsTable predictions={predictions} />,
    )

    await user.selectOptions(
      screen.getByLabelText('Filter by risk level'),
      'Low',
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Clear Filters',
      }),
    )

    expect(
      screen.getByText('4 matching records'),
    ).toBeInTheDocument()
  })

  it('handles empty prediction datasets', () => {
    render(<BatchResultsTable predictions={[]} />)

    expect(
      screen.getByText(
        'No matching customer predictions found.',
      ),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Export CSV',
      }),
    ).toBeDisabled()
  })

  it('paginates large prediction datasets', async () => {
    const user = userEvent.setup()

    const largeDataset = Array.from(
      { length: 25 },
      (_, index) =>
        createPrediction(
          index + 1,
          `CUSTOMER-${index + 1}`,
          0.5,
          'High',
        ),
    )

    render(
      <BatchResultsTable predictions={largeDataset} />,
    )

    expect(screen.getAllByRole('row')).toHaveLength(11)

    await user.click(
      screen.getByRole('button', {
        name: 'Next page',
      }),
    )

    expect(
      screen.getByText('Showing 11–20 of 25 records'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('CUSTOMER-11'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('CUSTOMER-1'),
    ).not.toBeInTheDocument()
  })
})