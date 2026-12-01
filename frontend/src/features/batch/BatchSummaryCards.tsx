import {
  Users,
  CircleCheck,
  CircleX,
  UserMinus,
  UserCheck,
  TrendingUp,
  Activity,
  Percent,
} from 'lucide-react'

import MetricCard from '../../components/ui/MetricCard'

import {
  formatNumber,
  formatPercentage,
} from '../../utils/formatters'

import type {
  BatchSummary,
} from '../../types/prediction.types'

interface BatchSummaryCardsProps {
  summary: BatchSummary
}

export default function BatchSummaryCards({
  summary,
}: BatchSummaryCardsProps) {
  const metrics = [
    {
      title: 'Total Customers',
      value: formatNumber(summary.total_customers),
      description: 'Customer records submitted',
      icon: Users,
    },
    {
      title: 'Successful Predictions',
      value: formatNumber(summary.successful_predictions),
      description: 'Customers successfully analyzed',
      icon: CircleCheck,
    },
    {
      title: 'Failed Predictions',
      value: formatNumber(summary.failed_predictions),
      description: 'Records that could not be processed',
      icon: CircleX,
    },
    {
      title: 'Predicted Churn',
      value: formatNumber(summary.predicted_churn),
      description: 'Customers predicted to churn',
      icon: UserMinus,
    },
    {
      title: 'Predicted No Churn',
      value: formatNumber(summary.predicted_no_churn),
      description: 'Customers predicted to remain',
      icon: UserCheck,
    },
    {
      title: 'Predicted Churn Rate',
      value: summary.successful_predictions > 0
        ? formatPercentage(summary.predicted_churn_rate)
        : 'N/A',
      description: 'Churn among successful predictions',
      icon: TrendingUp,
    },
    {
      title: 'Average Churn Probability',
      value: summary.successful_predictions > 0
        ? formatPercentage(summary.average_churn_probability)
        : 'N/A',
      description: 'Mean predicted churn probability',
      icon: Activity,
    },
    {
      title: 'Processing Success Rate',
      value: summary.total_customers > 0
        ? formatPercentage(
            summary.successful_predictions /
              summary.total_customers,
          )
        : 'N/A',
      description: 'Successfully processed customer records',
      icon: Percent,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <MetricCard
          key={metric.title}
          {...metric}
        />
      ))}
    </div>
  )
}