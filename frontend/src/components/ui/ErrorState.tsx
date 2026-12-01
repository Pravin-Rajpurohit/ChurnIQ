import { AlertCircle, RefreshCw } from 'lucide-react'

interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

export default function ErrorState({
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-red-200 bg-surface-card p-6 text-center"
    >
      <AlertCircle size={30} className="text-red-500" />

      <h3 className="mt-3 font-semibold text-ink-primary">
        Something went wrong
      </h3>

      <p className="mt-2 text-sm text-ink-secondary">
        {message}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      )}
    </div>
  )
}