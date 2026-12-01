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
import { formatFeatureName } from '../../utils/formatters'

import type {
  ShapImportanceRecord,
} from '../../types/analytics.types'

interface ShapImportanceChartProps {
  records: ShapImportanceRecord[]
}

export default function ShapImportanceChart({
  records,
}: ShapImportanceChartProps) {
  const chartData = [...records]
    .sort(
      (a, b) =>
        b['Mean Absolute SHAP'] -
        a['Mean Absolute SHAP'],
    )
    .slice(0, 10)
    .map((record) => ({
      feature: formatFeatureName(record.Feature),
      importance: record['Mean Absolute SHAP'],
    }))

  return (
    <SectionCard
      title="Global SHAP Importance"
      description="Top 10 transformed features by average absolute contribution"
    >
      <div className="h-105 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              horizontal={false}
              stroke="#DEDCD3"
            />

            <XAxis
              type="number"
              tick={{ fontSize: 11, fill: '#64736A' }}
              tickFormatter={(value) => value.toFixed(2)}
            />

            <YAxis
              type="category"
              dataKey="feature"
              width={145}
              tick={{ fontSize: 10, fill: '#64736A' }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              formatter={(value) => [
                Number(value).toFixed(4),
                'Mean Absolute SHAP',
              ]}
              cursor={{ fill: '#EAEDE5' }}
              contentStyle={{
                borderRadius: '10px',
                border: '1px solid #DEDCD3',
              }}
            />

            <Bar
              dataKey="importance"
              fill="#C46B3B"
              radius={[0, 5, 5, 0]}
              maxBarSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  )
}