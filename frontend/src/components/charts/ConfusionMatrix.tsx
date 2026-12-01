import SectionCard from '../ui/SectionCard'
import { formatNumber } from '../../utils/formatters'

interface ConfusionMatrixProps {
  matrix: number[][]
}

export default function ConfusionMatrix({
  matrix,
}: ConfusionMatrixProps) {
  const [[tn, fp], [fn, tp]] = matrix

  const cells = [
    {
      label: 'True Negative',
      value: tn,
      correct: true,
    },
    {
      label: 'False Positive',
      value: fp,
      correct: false,
    },
    {
      label: 'False Negative',
      value: fn,
      correct: false,
    },
    {
      label: 'True Positive',
      value: tp,
      correct: true,
    },
  ]

  return (
    <SectionCard
      title="Confusion Matrix"
      description="Actual versus predicted customer outcomes"
    >
      <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-ink-secondary">
        Predicted Class
      </p>

      <div className="grid grid-cols-[80px_1fr_1fr] gap-2">
        <div />

        <p className="text-center text-xs font-medium text-ink-secondary">
          No Churn
        </p>

        <p className="text-center text-xs font-medium text-ink-secondary">
          Churn
        </p>

        {cells.map((cell, index) => (
          <MatrixCell
            key={cell.label}
            label={cell.label}
            value={cell.value}
            correct={cell.correct}
            rowLabel={
              index === 0
                ? 'No Churn'
                : index === 2
                  ? 'Churn'
                  : undefined
            }
          />
        ))}
      </div>

      <p className="mt-5 text-center text-xs text-ink-secondary">
        Total test predictions: {formatNumber(tn + fp + fn + tp)}
      </p>
    </SectionCard>
  )
}

interface MatrixCellProps {
  label: string
  value: number
  correct: boolean
  rowLabel?: string
}

function MatrixCell({
  label,
  value,
  correct,
  rowLabel,
}: MatrixCellProps) {
  return (
    <>
      {rowLabel && (
        <div className="flex flex-col justify-center text-xs text-ink-secondary">
          <span className="text-[10px] uppercase">Actual</span>
          <span className="font-medium">{rowLabel}</span>
        </div>
      )}

      <div
        className={`flex min-h-24 flex-col items-center justify-center rounded-lg p-3 text-center ${
          correct
            ? 'bg-brand-primary text-white'
            : 'bg-brand-accent/15 text-brand-accent'
        }`}
      >
        <p className="text-2xl font-bold">
          {formatNumber(value)}
        </p>

        <p className="mt-1 text-xs">
          {label}
        </p>
      </div>
    </>
  )
}