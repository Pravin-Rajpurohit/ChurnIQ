import { useMemo, useState } from 'react'
import { Search, Download } from 'lucide-react'

import SectionCard from '../../components/ui/SectionCard'
import RiskBadge from '../../components/ui/RiskBadge'
import Pagination from '../../components/ui/Pagination'

import { formatPercentage } from '../../utils/formatters'
import { downloadCsv } from '../../utils/csv'

import type {
  BatchPredictionItem,
} from '../../types/prediction.types'

interface BatchResultsTableProps {
  predictions: BatchPredictionItem[]
}

export default function BatchResultsTable({
  predictions,
}: BatchResultsTableProps) {
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState('All')
  const [predictionFilter, setPredictionFilter] =
    useState('All')

  const [sortOrder, setSortOrder] = useState('desc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const filteredPredictions = useMemo(() => {
    const query = search.trim().toLowerCase()

    return predictions
      .filter((item) => {
        const matchesSearch =
          !query ||
          String(item.customer_id ?? '')
            .toLowerCase()
            .includes(query) ||
          String(item.row_number).includes(query)

        const matchesRisk =
          riskFilter === 'All' ||
          item.prediction.risk_level === riskFilter

        const matchesPrediction =
          predictionFilter === 'All' ||
          item.prediction.prediction_label ===
            predictionFilter

        return (
          matchesSearch &&
          matchesRisk &&
          matchesPrediction
        )
      })
      .sort((a, b) =>
        sortOrder === 'desc'
          ? b.prediction.churn_probability -
            a.prediction.churn_probability
          : a.prediction.churn_probability -
            b.prediction.churn_probability,
      )
  }, [
    predictions,
    search,
    riskFilter,
    predictionFilter,
    sortOrder,
  ])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPredictions.length / pageSize),
  )

  const currentPage = Math.min(page, totalPages)

  const visiblePredictions = filteredPredictions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  function handleExport() {
    downloadCsv(
      'churniq_batch_predictions.csv',
      [
        'row_number',
        'customerID',
        'churn_probability',
        'classification_threshold',
        'prediction',
        'prediction_label',
        'risk_level',
        'model_name',
        'model_version',
      ],
      filteredPredictions.map((item) => [
        item.row_number,
        item.customer_id,
        item.prediction.churn_probability,
        item.prediction.classification_threshold,
        item.prediction.prediction,
        item.prediction.prediction_label,
        item.prediction.risk_level,
        item.prediction.model_name,
        item.prediction.model_version,
      ]),
    )
  }

  function clearFilters() {
    setSearch('')
    setRiskFilter('All')
    setPredictionFilter('All')
    setSortOrder('desc')
    setPage(1)
  }

  const controlClass =
    'w-full rounded-lg border border-line-default bg-surface-card px-3 py-2.5 text-sm outline-none focus:border-brand-primary'

  return (
    <SectionCard
      title="Customer Prediction Results"
      description="Search, filter and export individual customer predictions"
    >
      {/* Search and filters */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-3 text-ink-secondary"
          />

          <input
            type="search"
            aria-label="Search customers"
            placeholder="Customer ID or row..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            className={`${controlClass} pl-9`}
          />
        </div>

        <select
          aria-label="Filter by risk level"
          value={riskFilter}
          onChange={(event) => {
            setRiskFilter(event.target.value)
            setPage(1)
          }}
          className={controlClass}
        >
          <option value="All">All Risk Levels</option>
          <option value="Low">Low Risk</option>
          <option value="Medium">Medium Risk</option>
          <option value="High">High Risk</option>
          <option value="Very High">Very High Risk</option>
        </select>

        <select
          aria-label="Filter by prediction"
          value={predictionFilter}
          onChange={(event) => {
            setPredictionFilter(event.target.value)
            setPage(1)
          }}
          className={controlClass}
        >
          <option value="All">All Predictions</option>
          <option value="Churn">Churn</option>
          <option value="No Churn">No Churn</option>
        </select>

        <select
          aria-label="Sort by probability"
          value={sortOrder}
          onChange={(event) => {
            setSortOrder(event.target.value)
            setPage(1)
          }}
          className={controlClass}
        >
          <option value="desc">Highest Risk First</option>
          <option value="asc">Lowest Risk First</option>
        </select>
      </div>

      {/* Table controls */}

      <div className="my-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <p className="text-sm text-ink-secondary">
            {filteredPredictions.length} matching records
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-brand-primary hover:underline"
          >
            Clear Filters
          </button>
        </div>

        <button
          type="button"
          disabled={filteredPredictions.length === 0}
          onClick={handleExport}
          className="flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-hover disabled:opacity-50"
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      {/* Results table */}

      <div className="overflow-x-auto">
        <table className="w-full min-w-180 text-left text-sm">
          <thead>
            <tr className="border-b border-line-default bg-surface-muted">
              {[
                'Row',
                'Customer ID',
                'Churn Probability',
                'Prediction',
                'Risk Level',
                'Model',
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
            {visiblePredictions.map((item) => (
              <tr
                key={item.row_number}
                className="border-b border-line-default hover:bg-surface-muted/50"
              >
                <td className="px-4 py-3 text-ink-secondary">
                  {item.row_number}
                </td>

                <td className="px-4 py-3 font-medium text-ink-primary">
                  {item.customer_id ?? 'N/A'}
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-20 overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className={`h-full rounded-full ${
                          item.prediction.prediction === 1
                            ? 'bg-brand-accent'
                            : 'bg-brand-secondary'
                        }`}
                        style={{
                          width: `${item.prediction.churn_probability * 100}%`,
                        }}
                      />
                    </div>

                    <span className="font-medium">
                      {formatPercentage(
                        item.prediction.churn_probability,
                      )}
                    </span>
                  </div>
                </td>

                <td
                  className={`px-4 py-3 font-medium ${
                    item.prediction.prediction === 1
                      ? 'text-brand-accent'
                      : 'text-brand-secondary'
                  }`}
                >
                  {item.prediction.prediction_label}
                </td>

                <td className="px-4 py-3">
                  <RiskBadge
                    riskLevel={item.prediction.risk_level}
                  />
                </td>

                <td className="px-4 py-3 text-ink-secondary">
                  {item.prediction.model_name}
                </td>
              </tr>
            ))}

            {visiblePredictions.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="py-12 text-center text-ink-secondary"
                >
                  No matching customer predictions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}

      <div className="mt-5">
        <div className="mb-4 flex items-center justify-end gap-2">
          <label
            htmlFor="prediction-page-size"
            className="text-xs text-ink-secondary"
          >
            Rows per page
          </label>

          <select
            id="prediction-page-size"
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value))
              setPage(1)
            }}
            className="rounded-md border border-line-default px-2 py-1.5 text-sm"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <Pagination
          page={currentPage}
          pageSize={pageSize}
          totalItems={filteredPredictions.length}
          onPageChange={setPage}
        />
      </div>
    </SectionCard>
  )
}