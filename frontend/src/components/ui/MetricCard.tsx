import type { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  title: string
  value: string | number
  description: string
  icon: LucideIcon
}

export default function MetricCard({
  title,
  value,
  description,
  icon: Icon,
}: MetricCardProps) {
  return (
    <div className="rounded-xl border border-line-default bg-surface-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink-secondary">
          {title}
        </p>

        <div className="rounded-lg bg-brand-primary/10 p-2.5 text-brand-primary">
          <Icon size={20} />
        </div>
      </div>

      <p className="mt-3 text-3xl font-bold tracking-tight text-ink-primary">
        {value}
      </p>

      <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
        {description}
      </p>
    </div>
  )
}