import {
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react'

import SectionCard from '../../components/ui/SectionCard'
import RiskBadge from '../../components/ui/RiskBadge'
import ProbabilityGauge from '../../components/charts/ProbabilityGauge'

import { formatPercentage } from '../../utils/formatters'

import type {
  PredictionResponse,
} from '../../types/prediction.types'

interface PredictionResultProps {
  result: PredictionResponse
}

const riskRecommendations = {
  Low: 'Continue regular customer engagement and monitoring.',

  Medium:
    'Monitor customer satisfaction and consider proactive engagement.',

  High:
    'Prioritize customer outreach and investigate potential retention opportunities.',

  'Very High':
    'Prioritize immediate retention review and personalized customer outreach.',
}

export default function PredictionResult({
  result,
}: PredictionResultProps) {
  const willChurn = result.prediction === 1

  const details = [
    {
      label: 'Classification Threshold',
      value: formatPercentage(
        result.classification_threshold,
      ),
    },
    {
      label: 'No Churn Probability',
      value: formatPercentage(
        1 - result.churn_probability,
      ),
    },
    {
      label: 'Model',
      value: result.model_name,
    },
    {
      label: 'Model Version',
      value: result.model_version,
    },
  ]

  return (
    <SectionCard
      title="Prediction Result"
      description="Machine learning-based customer risk assessment"
    >
      <div aria-live="polite">
        <ProbabilityGauge
          probability={result.churn_probability}
          riskLevel={result.risk_level}
        />

        <div className="mt-2 flex flex-col items-center gap-3">
          <RiskBadge riskLevel={result.risk_level} />

          <div
            className={`flex items-center gap-2 text-xl font-bold ${
              willChurn
                ? 'text-brand-accent'
                : 'text-brand-primary'
            }`}
          >
            {willChurn ? (
              <AlertTriangle size={22} />
            ) : (
              <ShieldCheck size={22} />
            )}

            Predicted {result.prediction_label}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {details.map((item) => (
            <div
              key={item.label}
              className="rounded-lg bg-surface-muted p-3"
            >
              <p className="text-xs text-ink-secondary">
                {item.label}
              </p>

              <p className="mt-1 text-base font-semibold text-ink-primary">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-lg border border-line-default bg-surface-page p-4">
          <h3 className="text-sm font-semibold text-ink-primary">
            Suggested Retention Action
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            {riskRecommendations[result.risk_level]}
          </p>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-ink-secondary">
          This prediction is a statistical estimate based on
          historical customer data and should support, not
          replace, business decisions.
        </p>
      </div>
    </SectionCard>
  )
}