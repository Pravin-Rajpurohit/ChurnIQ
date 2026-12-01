import {
  useFeatureImportance,
  useShapImportance,
  useImportanceComparison,
} from '../../hooks/useAnalytics'

import FeatureImportanceChart from '../../components/charts/FeatureImportanceChart'
import ShapImportanceChart from '../../components/charts/ShapImportanceChart'
import ImportanceComparison from '../../components/charts/ImportanceComparison'

import LoadingState from '../../components/ui/LoadingState'
import ErrorState from '../../components/ui/ErrorState'

import { getApiErrorMessage } from '../../utils/apiError'

export default function FeatureAnalytics() {
  const featureImportance = useFeatureImportance()
  const shapImportance = useShapImportance()
  const comparison = useImportanceComparison()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-ink-primary">
          Feature Analytics
        </h2>

        <p className="mt-1 text-sm text-ink-secondary">
          Understand which customer attributes influence
          model predictions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {featureImportance.isPending ? (
          <LoadingState message="Loading feature importance..." />
        ) : featureImportance.isError ? (
          <ErrorState
            message={getApiErrorMessage(featureImportance.error)}
            onRetry={() => void featureImportance.refetch()}
          />
        ) : (
          <FeatureImportanceChart
            records={featureImportance.data.records}
          />
        )}

        {shapImportance.isPending ? (
          <LoadingState message="Loading SHAP importance..." />
        ) : shapImportance.isError ? (
          <ErrorState
            message={getApiErrorMessage(shapImportance.error)}
            onRetry={() => void shapImportance.refetch()}
          />
        ) : (
          <ShapImportanceChart
            records={shapImportance.data.records}
          />
        )}
      </div>

      {comparison.isPending ? (
        <LoadingState message="Loading importance comparison..." />
      ) : comparison.isError ? (
        <ErrorState
          message={getApiErrorMessage(comparison.error)}
          onRetry={() => void comparison.refetch()}
        />
      ) : (
        <ImportanceComparison
          records={comparison.data.records}
        />
      )}
    </div>
  )
}