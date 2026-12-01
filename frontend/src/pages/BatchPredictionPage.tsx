import { FileSpreadsheet } from 'lucide-react'

import BatchUpload from '../features/batch/BatchUpload'
import BatchSummaryCards from '../features/batch/BatchSummaryCards'
import BatchResultsTable from '../features/batch/BatchResultsTable'
import BatchValidationErrors from '../features/batch/BatchValidationErrors'

import RiskDistributionChart from '../components/charts/RiskDistributionChart'

import SectionCard from '../components/ui/SectionCard'
import LoadingState from '../components/ui/LoadingState'
import ErrorState from '../components/ui/ErrorState'

import { useBatchPrediction } from '../hooks/usePrediction'
import { getApiErrorMessage } from '../utils/apiError'

export default function BatchPredictionPage() {
  const batch = useBatchPrediction()

  function handleBatchPrediction(file: File) {
    batch.mutate(file)
  }

  function handleReset() {
    batch.reset()
  }

  return (
    <section className="space-y-6">
      {/* Page heading */}

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-primary">
          Batch Prediction
        </h1>

        <p className="mt-2 text-ink-secondary">
          Analyze multiple customers and identify churn
          risk at scale.
        </p>
      </div>

      {/* CSV upload */}

      <BatchUpload
        onSubmit={handleBatchPrediction}
        isPending={batch.isPending}
        onReset={handleReset}
      />

      {/* Loading state */}

      {batch.isPending && (
        <LoadingState message="Processing customer records and generating churn predictions..." />
      )}

      {/* Error state */}

      {batch.isError && (
        <ErrorState
          message={getApiErrorMessage(batch.error)}
          onRetry={
            batch.variables
              ? () => {
                  if (batch.variables) {
                    batch.mutate(batch.variables)
                  }
                }
              : undefined
          }
        />
      )}

      {/* Initial empty state */}

      {batch.isIdle && (
        <SectionCard
          title="Batch Analysis"
          description="Your customer analytics will appear here"
        >
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <div className="rounded-full bg-surface-muted p-6">
              <FileSpreadsheet
                size={40}
                className="text-brand-primary"
              />
            </div>

            <h3 className="mt-5 font-semibold text-ink-primary">
              Ready for Batch Prediction
            </h3>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">
              Upload a customer dataset to generate churn
              predictions, analyze risk distribution and
              export detailed customer reports.
            </p>
          </div>
        </SectionCard>
      )}

      {/* Batch prediction results */}

      {batch.isSuccess && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-ink-primary">
                Batch Analysis Results
              </h2>

              <p className="mt-1 break-all text-sm text-ink-secondary">
                Dataset: {batch.data.filename}
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                batch.data.summary.successful_predictions === 0
                  ? 'bg-red-100 text-red-800'
                  : batch.data.summary.failed_predictions > 0
                    ? 'bg-orange-100 text-orange-800'
                    : 'bg-green-100 text-green-800'
              }`}
            >
              {batch.data.summary.successful_predictions === 0
                ? 'No Successful Predictions'
                : batch.data.summary.failed_predictions > 0
                  ? 'Completed with Errors'
                  : 'Processing Completed'}
            </span>
          </div>

          <BatchSummaryCards
            summary={batch.data.summary}
          />

          <RiskDistributionChart
            distribution={
              batch.data.summary.risk_distribution
            }
          />

          <BatchResultsTable
            predictions={batch.data.predictions}
          />

          <BatchValidationErrors
            errors={batch.data.validation_errors}
          />
        </div>
      )}

      <footer className="border-t border-line-default py-4 text-center text-xs text-ink-secondary">
        ChurnIQ Customer Intelligence · Batch Prediction
      </footer>
    </section>
  )
}