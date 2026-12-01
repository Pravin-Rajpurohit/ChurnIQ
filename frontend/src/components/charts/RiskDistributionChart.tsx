import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import SectionCard from '../ui/SectionCard'

import {
  formatNumber,
  formatPercentage,
} from '../../utils/formatters'

import type {
  RiskLevel,
} from '../../types/prediction.types'

interface RiskDistributionChartProps {
  distribution: Record<string, number>
}

const riskLevels: RiskLevel[] = [
  'Low',
  'Medium',
  'High',
  'Very High',
]

const riskColors: Record<RiskLevel, string> = {
  Low: '#34765A',
  Medium: '#D4AD54',
  High: '#C46B3B',
  'Very High': '#A63D40',
}

export default function RiskDistributionChart({
  distribution,
}: RiskDistributionChartProps) {
  const chartData = riskLevels.map((risk) => ({
    name: risk,
    value: distribution[risk] ?? 0,
    color: riskColors[risk],
  }))

  const total = chartData.reduce(
    (sum, item) => sum + item.value,
    0,
  )

  return (
    <SectionCard
      title="Customer Risk Distribution"
      description="Distribution of successfully analyzed customers across risk categories"
    >
      {total === 0 ? (
        <div className="flex min-h-64 items-center justify-center text-sm text-ink-secondary">
          No successful predictions available.
        </div>
      ) : (
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
          <div className="relative h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData.filter(
                    (item) => item.value > 0,
                  )}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="62%"
                  outerRadius="85%"
                  paddingAngle={2}
                  stroke="none"
                >
                  {chartData
                    .filter((item) => item.value > 0)
                    .map((item) => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    ))}
                </Pie>

                <Tooltip
                  formatter={(value) => [
                    formatNumber(Number(value)),
                    'Customers',
                  ]}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #DEDCD3',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-ink-primary">
                {formatNumber(total)}
              </span>

              <span className="text-xs text-ink-secondary">
                Customers
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {chartData.map((item) => (
              <div
                key={item.name}
                className="rounded-lg border border-line-default p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-sm"
                      style={{
                        backgroundColor: item.color,
                      }}
                    />

                    <span className="text-sm font-medium text-ink-primary">
                      {item.name} Risk
                    </span>
                  </div>

                  <span className="text-sm font-semibold text-ink-primary">
                    {formatNumber(item.value)}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(item.value / total) * 100}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>

                  <span className="w-16 text-right text-xs text-ink-secondary">
                    {formatPercentage(item.value / total)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  )
}