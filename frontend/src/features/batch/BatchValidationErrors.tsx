import { useState } from 'react'

import {
  AlertTriangle,
  CircleCheck,
  Download,
} from 'lucide-react'

import SectionCard from '../../components/ui/SectionCard'
import Pagination from '../../components/ui/Pagination'

import { downloadCsv } from '../../utils/csv'

import type {
  BatchValidationError,
} from '../../types/prediction.types'

interface BatchValidationErrorsProps {
  errors: BatchValidationError[]
}

const PAGE_SIZE = 10

export default function BatchValidationErrors({
  errors,
}: BatchValidationErrorsProps) {
  const [page, setPage] = useState(1)

  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(errors.length / PAGE_SIZE)),
  )

  const visibleErrors = errors.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  function handleExport() {
    downloadCsv(
      'churniq_validation_errors.csv',
      [
        'row_number',
        'customerID',
        'validation_errors',
      ],
      errors.map((item) => [
        item.row_number,
        item.customer_id,
        item.errors.join('; '),
      ]),
    )
  }

  return (
    <SectionCard
      title="Data Validation Report"
      description="Customer records rejected during batch processing"
    >
      {errors.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg bg-green-50 p-8 text-center">
          <CircleCheck
            size={36}
            className="text-green-700"
          />

          <h3 className="mt-3 font-semibold text-green-800">
            No Validation Errors
          </h3>

          <p className="mt-2 text-sm text-green-700">
            All submitted customer records passed validation.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-orange-200 bg-orange-50 p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle
                size={22}
                className="shrink-0 text-orange-700"
              />

              <div>
                <p className="text-sm font-semibold text-orange-800">
                  {errors.length} invalid customer records
                </p>

                <p className="mt-1 text-xs text-orange-700">
                  Correct these records and upload them again.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExport}
              className="flex items-center gap-2 rounded-lg border border-orange-200 bg-white px-3 py-2 text-sm font-medium text-orange-800 hover:bg-orange-100"
            >
              <Download size={16} />
              Export Errors
            </button>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-140 text-left text-sm">
              <thead>
                <tr className="border-b border-line-default bg-surface-muted">
                  {[
                    'Row Number',
                    'Customer ID',
                    'Validation Errors',
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-4 py-3 text-xs font-semibold text-ink-secondary"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {visibleErrors.map((item) => (
                  <tr
                    key={item.row_number}
                    className="border-b border-line-default"
                  >
                    <td className="px-4 py-4 align-top">
                      {item.row_number}
                    </td>

                    <td className="px-4 py-4 align-top font-medium">
                      {item.customer_id ?? 'N/A'}
                    </td>

                    <td className="px-4 py-4">
                      <ul className="space-y-2">
                        {item.errors.map((error, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2 text-sm text-red-700"
                          >
                            <AlertTriangle
                              size={14}
                              className="mt-0.5 shrink-0"
                            />

                            <span>{error}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5">
            <Pagination
              page={currentPage}
              pageSize={PAGE_SIZE}
              totalItems={errors.length}
              onPageChange={setPage}
            />
          </div>
        </>
      )}
    </SectionCard>
  )
}