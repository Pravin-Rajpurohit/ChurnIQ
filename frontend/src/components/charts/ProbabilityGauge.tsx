import { formatPercentage } from '../../utils/formatters'
import type { RiskLevel } from '../../types/prediction.types'

interface ProbabilityGaugeProps {
  probability: number
  riskLevel: RiskLevel
}

const riskColors: Record<RiskLevel, string> = {
  Low: '#34765A',
  Medium: '#D4AD54',
  High: '#C46B3B',
  'Very High': '#A63D40',
}

export default function ProbabilityGauge({
  probability,
  riskLevel,
}: ProbabilityGaugeProps) {
  const radius = 80
  const circumference = 2 * Math.PI * radius

  const progress = Math.min(
    Math.max(probability, 0),
    1,
  )

  const offset = circumference * (1 - progress)

  return (
    <div className="mx-auto w-full max-w-60">
      <svg
        viewBox="0 0 200 200"
        className="w-full"
        role="img"
        aria-label={`Churn probability: ${formatPercentage(probability)}`}
      >
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke="#EAEDE5"
          strokeWidth="14"
        />

        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke={riskColors[riskLevel]}
          strokeWidth="14"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 100 100)"
          className="transition-all duration-700"
        />

        <text
          x="100"
          y="96"
          textAnchor="middle"
          fontSize="30"
          fontWeight="700"
          fill="#192E25"
        >
          {formatPercentage(probability)}
        </text>

        <text
          x="100"
          y="117"
          textAnchor="middle"
          fontSize="11"
          fill="#64736A"
        >
          Churn Probability
        </text>
      </svg>
    </div>
  )
}