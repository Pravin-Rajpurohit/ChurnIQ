import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'

import AppLayout from '../components/layout/AppLayout'
import LoadingState from '../components/ui/LoadingState'

const DashboardPage = lazy(
  () => import('../pages/DashboardPage'),
)

const PredictionPage = lazy(
  () => import('../pages/PredictionPage'),
)

const ExplainabilityPage = lazy(
  () => import('../pages/ExplainabilityPage'),
)

const BatchPredictionPage = lazy(
  () => import('../pages/BatchPredictionPage'),
)

const NotFoundPage = lazy(
  () => import('../pages/NotFoundPage'),
)

export default function AppRoutes() {
  return (
    <Suspense
      fallback={
        <LoadingState message="Loading application..." />
      }
    >
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<DashboardPage />} />

          <Route
            path="predict"
            element={<PredictionPage />}
          />

          <Route
            path="explain"
            element={<ExplainabilityPage />}
          />

          <Route
            path="batch"
            element={<BatchPredictionPage />}
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}