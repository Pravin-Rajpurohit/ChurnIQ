import { useModelMetadata } from '../../hooks/useAnalytics'

import SectionCard from '../../components/ui/SectionCard'
import LoadingState from '../../components/ui/LoadingState'
import ErrorState from '../../components/ui/ErrorState'

import { getApiErrorMessage } from '../../utils/apiError'

import {
  formatNumber,
  formatDate,
  formatPercentage,
} from '../../utils/formatters'

export default function ModelInformation() {
  const metadata = useModelMetadata()

  if (metadata.isPending) {
    return <LoadingState message="Loading model information..." />
  }

  if (metadata.isError) {
    return (
      <ErrorState
        message={getApiErrorMessage(metadata.error)}
        onRetry={() => void metadata.refetch()}
      />
    )
  }

  const model = metadata.data

  const information = [
    { label: 'Model Name', value: model.model_name },
    { label: 'Model Version', value: model.model_version },
    {
      label: 'Classification Threshold',
      value: formatPercentage(model.classification_threshold, 0),
    },
    {
      label: 'Training Samples',
      value: formatNumber(model.training_samples),
    },
    {
      label: 'Testing Samples',
      value: formatNumber(model.testing_samples),
    },
    {
      label: 'Original Features',
      value: model.original_feature_count,
    },
    {
      label: 'Transformed Features',
      value: model.transformed_feature_count,
    },
    {
      label: 'Calibration Method',
      value: model.calibration_method === 'none'
        ? 'No recalibration'
        : model.calibration_method,
    },
    {
      label: 'Model Created',
      value: formatDate(model.created_at),
    },
    {
      label: 'Target Variable',
      value: model.target_name,
    },
  ]

  return (
    <SectionCard
      title="Model Information"
      description="Training configuration and model artifact metadata"
    >
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {information.map((item) => (
          <div
            key={item.label}
            className="rounded-lg bg-surface-muted/60 p-4"
          >
            <dt className="text-xs font-medium text-ink-secondary">
              {item.label}
            </dt>

            <dd className="mt-2 break-words text-lg font-semibold text-ink-primary">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 border-t border-line-default pt-5">
        <h3 className="text-sm font-semibold text-ink-primary">
          Model Library Versions
        </h3>

        <div className="mt-3 flex flex-wrap gap-2">
          {Object.entries(model.library_versions).map(
            ([library, version]) => (
              <span
                key={library}
                className="rounded-md bg-surface-muted px-3 py-2 text-xs text-ink-secondary"
              >
                {library}: {version}
              </span>
            ),
          )}
        </div>
      </div>
    </SectionCard>
  )
}