import {
  TrendingUp,
  TrendingDown,
} from 'lucide-react'

import SectionCard from '../../components/ui/SectionCard'

import {
  formatFeatureName,
  formatDecimal,
  formatPercentage,
} from '../../utils/formatters'

import type {
  ExplanationResponse,
} from '../../types/prediction.types'

interface ExplanationSummaryProps {
  explanation: ExplanationResponse
}

export default function ExplanationSummary({
  explanation,
}: ExplanationSummaryProps) {
  const contributions = explanation.feature_contributions

  const riskIncreasing = contributions
    .filter((item) => item.shap_value > 0)
    .sort((a, b) => b.shap_value - a.shap_value)
    .slice(0, 3)

  const riskDecreasing = contributions
    .filter((item) => item.shap_value < 0)
    .sort((a, b) => a.shap_value - b.shap_value)
    .slice(0, 3)

  const baselineProbability =
    1 / (1 + Math.exp(-explanation.base_value))

  const totalContribution = contributions.reduce(
    (sum, item) => sum + item.shap_value,
    0,
  )

  return (
    <SectionCard
      title="Explanation Summary"
      description="Key factors behind the customer's churn prediction"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
          <div className="flex items-center gap-2 text-orange-800">
            <TrendingUp size={18} />

            <h3 className="text-sm font-semibold">
              Top Risk-Increasing Factors
            </h3>
          </div>

          <div className="mt-4 space-y-3">
            {riskIncreasing.length === 0 && (
              <p className="text-sm text-ink-secondary">
                No positive SHAP contributions.
              </p>
            )}

            {riskIncreasing.map((item) => (
              <div
                key={item.feature}
                className="flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-medium text-ink-primary">
                    {formatFeatureName(item.feature)}
                  </p>

                  <p className="text-xs text-ink-secondary">
                    {String(item.feature_value)}
                  </p>
                </div>

                <span className="text-sm font-semibold text-orange-800">
                  +{formatDecimal(item.shap_value)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
          <div className="flex items-center gap-2 text-green-800">
            <TrendingDown size={18} />

            <h3 className="text-sm font-semibold">
              Top Risk-Decreasing Factors
            </h3>
          </div>

          <div className="mt-4 space-y-3">
            {riskDecreasing.length === 0 && (
              <p className="text-sm text-ink-secondary">
                No negative SHAP contributions.
              </p>
            )}

            {riskDecreasing.map((item) => (
              <div
                key={item.feature}
                className="flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-medium text-ink-primary">
                    {formatFeatureName(item.feature)}
                  </p>

                  <p className="text-xs text-ink-secondary">
                    {String(item.feature_value)}
                  </p>
                </div>

                <span className="text-sm font-semibold text-green-800">
                  {formatDecimal(item.shap_value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {[
          {
            label: 'Baseline Probability',
            value: formatPercentage(baselineProbability),
          },
          {
            label: 'Reconstructed Probability',
            value: formatPercentage(
              explanation.reconstructed_probability,
            ),
          },
          {
            label: 'Base Value (Log-Odds)',
            value: formatDecimal(explanation.base_value),
          },
          {
            label: 'Total SHAP Contribution',
            value: formatDecimal(totalContribution),
          },
          {
            label: 'Model Output (Log-Odds)',
            value: formatDecimal(explanation.model_output),
          },
          {
            label: 'Explained Features',
            value: contributions.length,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg bg-surface-muted p-3"
          >
            <p className="text-xs text-ink-secondary">
              {item.label}
            </p>

            <p className="mt-2 text-lg font-semibold text-ink-primary">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-ink-secondary">
        SHAP explains how features contribute to model
        predictions. These contributions do not establish
        causal relationships between customer attributes
        and churn.
      </p>
    </SectionCard>
  )
}