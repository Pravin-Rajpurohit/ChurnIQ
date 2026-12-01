import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import LoadingState from '../../components/ui/LoadingState'
import ErrorState from '../../components/ui/ErrorState'

describe('LoadingState', () => {
  it('renders the default loading message', () => {
    render(<LoadingState />)

    expect(
      screen.getByText('Loading data...'),
    ).toBeInTheDocument()
  })

  it('renders a custom loading message', () => {
    render(
      <LoadingState message="Processing customers..." />,
    )

    expect(
      screen.getByText('Processing customers...'),
    ).toBeInTheDocument()
  })

  it('provides an accessible status role', () => {
    render(<LoadingState />)

    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})

describe('ErrorState', () => {
  it('renders the error message', () => {
    render(
      <ErrorState message="Backend unavailable" />,
    )

    expect(
      screen.getByText('Backend unavailable'),
    ).toBeInTheDocument()
  })

  it('provides an accessible alert role', () => {
    render(<ErrorState message="Request failed" />)

    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('renders retry button when callback is provided', () => {
    render(
      <ErrorState
        message="Request failed"
        onRetry={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('button', { name: /try again/i }),
    ).toBeInTheDocument()
  })

  it('does not render retry button without callback', () => {
    render(<ErrorState message="Request failed" />)

    expect(
      screen.queryByRole('button', { name: /try again/i }),
    ).not.toBeInTheDocument()
  })

  it('calls retry callback when clicked', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    render(
      <ErrorState
        message="Request failed"
        onRetry={onRetry}
      />,
    )

    await user.click(
      screen.getByRole('button', { name: /try again/i }),
    )

    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})