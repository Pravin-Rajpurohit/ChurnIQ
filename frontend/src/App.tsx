import AppRoutes from './routes/AppRoutes'

import ErrorBoundary from './components/ui/ErrorBoundary'
import NetworkStatus from './components/ui/NetworkStatus'

export default function App() {
  return (
    <ErrorBoundary>
      <NetworkStatus />
      <AppRoutes />
    </ErrorBoundary>
  )
}