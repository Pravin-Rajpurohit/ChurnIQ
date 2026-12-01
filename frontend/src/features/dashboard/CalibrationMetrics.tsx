import SectionCard from '../../components/ui/SectionCard'

import {
  formatDecimal,
  formatPercentage,
} from '../../utils/formatters'

import type { ModelMetrics } from '../../types/analytics.types'

interface CalibrationMetricsProps {
  metrics: ModelMetrics
}

export default function CalibrationMetrics({
  metrics,
}: CalibrationMetricsProps) {
  const calibrationMetrics = [
    {
      label: 'Brier Score',
      value: formatDecimal(metrics.brier_score),
      description: 'Mean squared probability error',
      preference: 'Lower is better',
    },
    {
      label: 'Log Loss',
      value: formatDecimal(metrics.log_loss),
      description: 'Penalty for incorrect probability estimates',
      preference: 'Lower is better',
    },
    {
      label: 'Brier Skill Score',
      value: formatPercentage(metrics.brier_skill_score),
      description: 'Improvement over the reference predictor',
      preference: 'Higher is better',
    },
    {
      label: 'Expected Calibration Error',
      value: formatPercentage(
        metrics.expected_calibration_error,
      ),
      description: 'Weighted gap between confidence and observed outcomes',
      preference: 'Lower is better',
    },
  ]

  return (
    <SectionCard
      title="Probability Calibration"
      description="Evaluate the reliability of predicted churn probabilities"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {calibrationMetrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-lg border border-line-default p-4"
          >
            <p className="text-sm font-medium text-ink-secondary">
              {metric.label}
            </p>

            <p className="mt-2 text-2xl font-bold text-brand-primary">
              {metric.value}
            </p>

            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              {metric.description}
            </p>

            <p className="mt-3 text-xs font-medium text-brand-secondary">
              {metric.preference}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-lg bg-surface-muted p-4">
        <p className="text-sm font-medium text-ink-primary">
          Why probability calibration matters
        </p>

        <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
          Reliable probability estimates help businesses prioritize
          customer retention efforts based on predicted churn risk.
          Classification accuracy alone does not guarantee reliable
          probability estimates.
        </p>
      </div>
    </SectionCard>
  )
}