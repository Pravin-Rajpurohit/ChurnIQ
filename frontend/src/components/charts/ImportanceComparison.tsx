import SectionCard from '../ui/SectionCard'

import {
  formatFeatureName,
  formatDecimal,
} from '../../utils/formatters'

import type {
  ImportanceComparisonRecord,
} from '../../types/analytics.types'

interface ImportanceComparisonProps {
  records: ImportanceComparisonRecord[]
}

export default function ImportanceComparison({
  records,
}: ImportanceComparisonProps) {
  const topFeatures = [...records]
    .sort((a, b) => a['Gain Rank'] - b['Gain Rank'])
    .slice(0, 10)

  return (
    <SectionCard
      title="Feature Importance Comparison"
      description="Comparison of XGBoost gain and SHAP importance rankings"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-160 text-left text-sm">
          <thead>
            <tr className="border-b border-line-default bg-surface-muted text-ink-secondary">
              {[
                'Feature',
                'Gain Importance',
                'Mean SHAP',
                'Gain Rank',
                'SHAP Rank',
                'Rank Difference',
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {topFeatures.map((record) => {
              const difference = Math.abs(
                record['Gain Rank'] - record['SHAP Rank'],
              )

              return (
                <tr
                  key={record.Feature}
                  className="border-b border-line-default transition-colors hover:bg-surface-muted/50"
                >
                  <td className="px-4 py-3 font-medium text-ink-primary">
                    {formatFeatureName(record.Feature)}
                  </td>

                  <td className="px-4 py-3">
                    {formatDecimal(record.Importance)}
                  </td>

                  <td className="px-4 py-3">
                    {formatDecimal(record['Mean Absolute SHAP'])}
                  </td>

                  <td className="px-4 py-3">
                    #{record['Gain Rank']}
                  </td>

                  <td className="px-4 py-3">
                    #{record['SHAP Rank']}
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`rounded-md px-2 py-1 text-xs font-medium ${
                        difference >= 5
                          ? 'bg-brand-accent/15 text-brand-accent'
                          : 'bg-brand-primary/10 text-brand-primary'
                      }`}
                    >
                      {difference}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-ink-secondary">
        Showing the top 10 features ranked by XGBoost gain.
        Rank difference measures disagreement between the two
        importance methods.
      </p>
    </SectionCard>
  )
}