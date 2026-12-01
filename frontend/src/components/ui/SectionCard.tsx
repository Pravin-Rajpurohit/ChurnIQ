import type { ReactNode } from 'react'

interface SectionCardProps {
  title: string
  description?: string
  children: ReactNode
  className?: string
}

export default function SectionCard({
  title,
  description,
  children,
  className = '',
}: SectionCardProps) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-line-default bg-surface-card p-5 shadow-sm ${className}`}
    >
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-ink-primary">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-sm text-ink-secondary">
            {description}
          </p>
        )}
      </div>

      {children}
    </section>
  )
}