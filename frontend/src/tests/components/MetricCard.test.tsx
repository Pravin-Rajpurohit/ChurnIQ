import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Activity } from 'lucide-react'

import MetricCard from '../../components/ui/MetricCard'

describe('MetricCard', () => {
  it('renders the metric title', () => {
    render(
      <MetricCard
        title="Accuracy"
        value="76.37%"
        description="Overall correct predictions"
        icon={Activity}
      />,
    )

    expect(screen.getByText('Accuracy')).toBeInTheDocument()
  })

  it('renders the metric value', () => {
    render(
      <MetricCard
        title="ROC-AUC"
        value="84.76%"
        description="Model discrimination"
        icon={Activity}
      />,
    )

    expect(screen.getByText('84.76%')).toBeInTheDocument()
  })

  it('renders the metric description', () => {
    render(
      <MetricCard
        title="Recall"
        value="74.87%"
        description="Actual churners correctly identified"
        icon={Activity}
      />,
    )

    expect(
      screen.getByText('Actual churners correctly identified'),
    ).toBeInTheDocument()
  })

  it('supports numerical metric values', () => {
    render(
      <MetricCard
        title="Total Customers"
        value={1000}
        description="Submitted records"
        icon={Activity}
      />,
    )

    expect(screen.getByText('1000')).toBeInTheDocument()
  })
})