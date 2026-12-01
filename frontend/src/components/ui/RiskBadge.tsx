import type { RiskLevel } from '../../types/prediction.types'

interface RiskBadgeProps {
  riskLevel: RiskLevel
}

const riskStyles: Record<RiskLevel, string> = {
  Low: 'bg-green-100 text-green-800',
  Medium: 'bg-amber-100 text-amber-800',
  High: 'bg-orange-100 text-orange-800',
  'Very High': 'bg-red-100 text-red-800',
}

export default function RiskBadge({
  riskLevel,
}: RiskBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${riskStyles[riskLevel]}`}
    >
      <span className="h-2 w-2 rounded-full bg-current" />

      {riskLevel} Risk
    </span>
  )
}