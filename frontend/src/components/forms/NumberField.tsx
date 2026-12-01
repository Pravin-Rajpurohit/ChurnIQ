import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

interface NumberFieldProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export default function NumberField({
  label,
  error,
  id,
  ...props
}: NumberFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={fieldId}
        className="block text-sm font-medium text-ink-primary"
      >
        {label}
      </label>

      <input
        {...props}
        id={fieldId}
        type="number"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`w-full rounded-lg border bg-surface-card px-3 py-2.5 text-sm text-ink-primary outline-none transition-colors focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/10 ${
          error ? 'border-red-500' : 'border-line-default'
        }`}
      />

      {error && (
        <p
          id={`${fieldId}-error`}
          className="text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  )
}