import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts'

import SectionCard from '../ui/SectionCard'

import { formatFeatureName } from '../../utils/formatters'

import type {
  FeatureContribution,
} from '../../types/prediction.types'

interface ShapContributionChartProps {
  contributions: FeatureContribution[]
}

export default function ShapContributionChart({
  contributions,
}: ShapContributionChartProps) {
  const chartData = [...contributions]
    .sort((a, b) => b.absolute_impact - a.absolute_impact)
    .slice(0, 10)
    .map((item) => ({
      feature: formatFeatureName(item.feature),
      impact: item.shap_value,
    }))

  return (
    <SectionCard
      title="SHAP Feature Contributions"
      description="Top 10 features influencing this customer's prediction"
    >
      <div className="h-105 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{
              top: 10,
              right: 20,
              left: 10,
              bottom: 10,
            }}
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
              width={120}
              tick={{ fontSize: 11, fill: '#64736A' }}
              axisLine={false}
              tickLine={false}
            />

            <ReferenceLine
              x={0}
              stroke="#64736A"
              strokeWidth={1.5}
            />

            <Tooltip
              formatter={(value) => [
                Number(value).toFixed(4),
                'SHAP contribution',
              ]}
              cursor={{ fill: '#EAEDE5' }}
              contentStyle={{
                borderRadius: '10px',
                border: '1px solid #DEDCD3',
              }}
            />

            <Bar
              dataKey="impact"
              maxBarSize={25}
              radius={3}
            >
              {chartData.map((item) => (
                <Cell
                  key={item.feature}
                  fill={
                    item.impact > 0
                      ? '#C46B3B'
                      : item.impact < 0
                        ? '#34765A'
                        : '#64736A'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex flex-wrap gap-5 text-xs text-ink-secondary">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-brand-accent" />
          Increases churn risk
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-brand-secondary" />
          Decreases churn risk
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-ink-secondary">
        SHAP contributions are expressed in log-odds,
        not percentage-point changes in churn probability.
      </p>
    </SectionCard>
  )
}