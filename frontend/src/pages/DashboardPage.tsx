import { RefreshCw } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'

import { useModelMetrics } from '../hooks/useAnalytics'
import { getApiErrorMessage } from '../utils/apiError'

import ModelKPIs from '../features/dashboard/ModelKPIs'
import FeatureAnalytics from '../features/dashboard/FeatureAnalytics'
import ModelInformation from '../features/dashboard/ModelInformation'
import CalibrationMetrics from '../features/dashboard/CalibrationMetrics'

import ModelPerformanceChart from '../components/charts/ModelPerformanceChart'
import ConfusionMatrix from '../components/charts/ConfusionMatrix'

import LoadingState from '../components/ui/LoadingState'
import ErrorState from '../components/ui/ErrorState'

export default function DashboardPage() {
  const metrics = useModelMetrics()
  const queryClient = useQueryClient()

  function refreshAnalytics() {
    void queryClient.invalidateQueries({
      queryKey: ['analytics'],
    })
  }

  return (
    <section className="space-y-6">
      {/* Page heading */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink-primary">
            Overview Dashboard
          </h1>

          <p className="mt-2 text-ink-secondary">
            Monitor model performance and customer churn insights.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshAnalytics}
          className="flex w-fit items-center gap-2 rounded-lg border border-line-default bg-surface-card px-4 py-2.5 text-sm font-medium text-ink-primary transition-colors hover:bg-surface-muted"
        >
          <RefreshCw size={16} />
          Refresh Analytics
        </button>
      </div>

      {/* Model evaluation */}

      {metrics.isPending ? (
        <LoadingState message="Loading model analytics..." />
      ) : metrics.isError ? (
        <ErrorState
          message={getApiErrorMessage(metrics.error)}
          onRetry={() => void metrics.refetch()}
        />
      ) : (
        <>
          <ModelKPIs metrics={metrics.data} />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
            <ModelPerformanceChart metrics={metrics.data} />

            <ConfusionMatrix
              matrix={metrics.data.confusion_matrix}
            />
          </div>
        </>
      )}

      {/* Global feature analytics */}

      <FeatureAnalytics />

      {/* Model details */}

      <div>
        <h2 className="text-xl font-semibold text-ink-primary">
          Model Reliability & Configuration
        </h2>

        <p className="mt-1 text-sm text-ink-secondary">
          Explore probability reliability and model training details.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {metrics.isPending ? (
          <LoadingState message="Loading calibration metrics..." />
        ) : metrics.isError ? (
          <ErrorState
            message={getApiErrorMessage(metrics.error)}
            onRetry={() => void metrics.refetch()}
          />
        ) : (
          <CalibrationMetrics metrics={metrics.data} />
        )}

        <ModelInformation />
      </div>

      {/* Dashboard footer */}

      <footer className="border-t border-line-default py-4 text-center text-xs text-ink-secondary">
        ChurnIQ Customer Intelligence · Model evaluation analytics
      </footer>
    </section>
  )
}