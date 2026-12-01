import { useRef, useState } from 'react'

import {
  UploadCloud,
  FileSpreadsheet,
  X,
  Download,
  LoaderCircle,
} from 'lucide-react'

import SectionCard from '../../components/ui/SectionCard'
import { downloadCustomerTemplate } from '../../utils/csv'

interface BatchUploadProps {
  onSubmit: (file: File) => void
  isPending?: boolean
  onReset?: () => void
}

const MAX_FILE_SIZE = 5 * 1024 * 1024

export default function BatchUpload({
  onSubmit,
  isPending = false,
  onReset,
}: BatchUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [isDragging, setIsDragging] = useState(false)

  function selectFile(selectedFile?: File) {
    if (!selectedFile || isPending) return

    setError('')
    setFile(null)
    onReset?.()

    if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
      setError('Only CSV files are supported.')
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError('File size must not exceed 5 MB.')
      return
    }

    if (selectedFile.size === 0) {
      setError('The selected file is empty.')
      return
    }

    setFile(selectedFile)
  }

  function removeFile() {
    setFile(null)
    setError('')

    if (inputRef.current) {
      inputRef.current.value = ''
    }

    onReset?.()
  }

  return (
    <SectionCard
      title="Upload Customer Dataset"
      description="Upload a CSV file containing customer information"
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        disabled={isPending}
        className="hidden"
        onChange={(event) => {
          selectFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />

      <div
        onDragOver={(event) => {
          event.preventDefault()

          if (!isPending) {
            setIsDragging(true)
          }
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setIsDragging(false)

          if (!isPending) {
            selectFile(event.dataTransfer.files[0])
          }
        }}
        className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          isDragging
            ? 'border-brand-primary bg-brand-primary/5'
            : 'border-line-default bg-surface-page'
        }`}
      >
        <UploadCloud
          size={44}
          className="mx-auto text-brand-secondary"
        />

        <h3 className="mt-4 font-semibold text-ink-primary">
          Drag and drop your CSV file
        </h3>

        <p className="mt-2 text-sm text-ink-secondary">
          Maximum 5 MB and 10,000 customer records
        </p>

        <button
          type="button"
          disabled={isPending}
          onClick={() => inputRef.current?.click()}
          className="mt-5 rounded-lg bg-brand-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-hover disabled:opacity-60"
        >
          Browse Files
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {file && (
        <div className="mt-4 flex items-center gap-3 rounded-lg border border-line-default bg-surface-muted p-4">
          <FileSpreadsheet
            size={28}
            className="shrink-0 text-brand-primary"
          />

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink-primary">
              {file.name}
            </p>

            <p className="mt-1 text-xs text-ink-secondary">
              {(file.size / 1024).toFixed(2)} KB
            </p>
          </div>

          <button
            type="button"
            aria-label="Remove selected file"
            disabled={isPending}
            onClick={removeFile}
            className="rounded-md p-2 text-ink-secondary hover:bg-white disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={!file || isPending}
          onClick={() => {
            if (file) onSubmit(file)
          }}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? (
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
          ) : (
            <FileSpreadsheet size={18} />
          )}

          {isPending
            ? 'Processing Customers...'
            : 'Run Batch Prediction'}
        </button>

        <button
          type="button"
          onClick={downloadCustomerTemplate}
          className="flex items-center justify-center gap-2 rounded-lg border border-line-default bg-surface-card px-4 py-3 text-sm font-medium text-ink-primary hover:bg-surface-muted"
        >
          <Download size={16} />
          CSV Template
        </button>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-ink-secondary">
        The CSV must contain all 19 required customer
        features. An optional customerID column can be
        included to identify individual customers.
      </p>
    </SectionCard>
  )
}