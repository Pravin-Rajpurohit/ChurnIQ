import { LoaderCircle } from 'lucide-react'

interface LoadingStateProps {
  message?: string
}

export default function LoadingState({
  message = 'Loading data...',
}: LoadingStateProps) {
  return (
    <div
      role="status"
      className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-line-default bg-surface-card p-6"
    >
      <LoaderCircle
        size={28}
        className="animate-spin text-brand-primary"
      />

      <p className="text-sm text-ink-secondary">
        {message}
      </p>
    </div>
  )
}