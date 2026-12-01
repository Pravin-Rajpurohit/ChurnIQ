import SectionCard from '../../components/ui/SectionCard'

import {
  formatFeatureName,
  formatDecimal,
} from '../../utils/formatters'

import type {
  FeatureContribution,
} from '../../types/prediction.types'

interface FeatureContributionTableProps {
  contributions: FeatureContribution[]
}

export default function FeatureContributionTable({
  contributions,
}: FeatureContributionTableProps) {
  const sortedContributions = [...contributions].sort(
    (a, b) => b.absolute_impact - a.absolute_impact,
  )

  return (
    <SectionCard
      title="Detailed Feature Contributions"
      description="Individual SHAP contributions for all customer features"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-160 text-left text-sm">
          <thead>
            <tr className="border-b border-line-default bg-surface-muted">
              {[
                'Rank',
                'Feature',
                'Customer Value',
                'SHAP Value',
                'Absolute Impact',
                'Direction',
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold text-ink-secondary"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {sortedContributions.map((item, index) => (
              <tr
                key={item.feature}
                className="border-b border-line-default hover:bg-surface-muted/50"
              >
                <td className="px-4 py-3 text-ink-secondary">
                  {index + 1}
                </td>

                <td className="px-4 py-3 font-medium text-ink-primary">
                  {formatFeatureName(item.feature)}
                </td>

                <td className="px-4 py-3">
                  {String(item.feature_value ?? 'N/A')}
                </td>

                <td
                  className={`px-4 py-3 font-medium ${
                    item.shap_value > 0
                      ? 'text-brand-accent'
                      : item.shap_value < 0
                        ? 'text-brand-secondary'
                        : 'text-ink-secondary'
                  }`}
                >
                  {item.shap_value > 0 ? '+' : ''}
                  {formatDecimal(item.shap_value)}
                </td>

                <td className="px-4 py-3">
                  {formatDecimal(item.absolute_impact)}
                </td>

                <td className="px-4 py-3">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ${
                      item.impact_direction === 'Increases Risk'
                        ? 'bg-orange-100 text-orange-800'
                        : item.impact_direction === 'Decreases Risk'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-surface-muted text-ink-secondary'
                    }`}
                  >
                    {item.impact_direction}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-ink-secondary">
        Showing all {sortedContributions.length} original
        customer features, ranked by absolute SHAP impact.
      </p>
    </SectionCard>
  )
}