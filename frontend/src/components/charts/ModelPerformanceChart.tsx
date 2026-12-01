import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import SectionCard from '../ui/SectionCard'
import type { ModelMetrics } from '../../types/analytics.types'

interface ModelPerformanceChartProps {
  metrics: ModelMetrics
}

export default function ModelPerformanceChart({
  metrics,
}: ModelPerformanceChartProps) {
  const chartData = [
    { name: 'Accuracy', score: metrics.Accuracy * 100 },
    { name: 'Precision', score: metrics.Precision * 100 },
    { name: 'Recall', score: metrics.Recall * 100 },
    { name: 'F1 Score', score: metrics['F1 Score'] * 100 },
    { name: 'ROC-AUC', score: metrics['ROC-AUC'] * 100 },
    {
      name: 'Avg. Precision',
      score: metrics['Average Precision'] * 100,
    },
  ]

  return (
    <SectionCard
      title="Model Performance"
      description="Evaluation metrics on the held-out test dataset"
    >
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -15, bottom: 10 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#DEDCD3"
            />

            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: '#64736A' }}
              axisLine={false}
              tickLine={false}
              interval={0}
              angle={-20}
              textAnchor="end"
              height={55}
            />

            <YAxis
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              tick={{ fontSize: 11, fill: '#64736A' }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              formatter={(value) => [
                `${Number(value).toFixed(2)}%`,
                'Score',
              ]}
              contentStyle={{
                borderRadius: '10px',
                border: '1px solid #DEDCD3',
              }}
              cursor={{ fill: '#EAEDE5' }}
            />

            <Bar
              dataKey="score"
              fill="#34765A"
              radius={[5, 5, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  )
}