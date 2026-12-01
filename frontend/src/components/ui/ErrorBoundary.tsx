import { Component } from 'react'
import type { ReactNode, ErrorInfo } from 'react'

import {
  AlertTriangle,
  RefreshCw,
  House,
} from 'lucide-react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {
      hasError: true,
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error(
        'Application rendering error:',
        error,
        info.componentStack,
      )
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-surface-page p-6">
          <div
            role="alert"
            className="w-full max-w-lg rounded-xl border border-line-default bg-surface-card p-8 text-center shadow-sm"
          >
            <AlertTriangle
              size={48}
              className="mx-auto text-brand-accent"
            />

            <h1 className="mt-5 text-2xl font-bold text-ink-primary">
              Something went wrong
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              ChurnIQ encountered an unexpected application
              error. Reload the page or return to the dashboard.
            </p>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex items-center justify-center gap-2 rounded-lg bg-brand-primary px-5 py-3 text-sm font-medium text-white hover:bg-brand-hover"
              >
                <RefreshCw size={16} />
                Reload Page
              </button>

              <a
                href="/"
                className="flex items-center justify-center gap-2 rounded-lg border border-line-default px-5 py-3 text-sm font-medium text-ink-primary hover:bg-surface-muted"
              >
                <House size={16} />
                Dashboard
              </a>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}