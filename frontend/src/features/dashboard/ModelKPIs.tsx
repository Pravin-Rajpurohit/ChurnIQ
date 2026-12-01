import {
  Target,
  ChartNoAxesCombined,
  ScanSearch,
  Activity,
} from 'lucide-react'

import MetricCard from '../../components/ui/MetricCard'
import { formatPercentage } from '../../utils/formatters'
import type { ModelMetrics } from '../../types/analytics.types'

interface ModelKPIsProps {
  metrics: ModelMetrics
}

export default function ModelKPIs({
  metrics,
}: ModelKPIsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        title="Accuracy"
        value={formatPercentage(metrics.Accuracy)}
        description="Overall correct predictions"
        icon={Target}
      />

      <MetricCard
        title="ROC-AUC"
        value={formatPercentage(metrics['ROC-AUC'])}
        description="Ability to distinguish churners"
        icon={ChartNoAxesCombined}
      />

      <MetricCard
        title="Recall"
        value={formatPercentage(metrics.Recall)}
        description="Actual churners correctly identified"
        icon={ScanSearch}
      />

      <MetricCard
        title="F1 Score"
        value={formatPercentage(metrics['F1 Score'])}
        description="Balance between precision and recall"
        icon={Activity}
      />
    </div>
  )
}