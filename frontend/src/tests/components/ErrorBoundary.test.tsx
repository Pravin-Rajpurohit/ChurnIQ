import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest'

import {
  render,
  screen,
} from '@testing-library/react'

import ErrorBoundary from '../../components/ui/ErrorBoundary'

function BrokenComponent(): never {
  throw new Error('Component crashed')
}

beforeEach(() => {
  vi.spyOn(console, 'error')
    .mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ErrorBoundary', () => {
  it('renders healthy child components', () => {
    render(
      <ErrorBoundary>
        <div>Application working</div>
      </ErrorBoundary>,
    )

    expect(
      screen.getByText('Application working'),
    ).toBeInTheDocument()
  })

  it('catches component rendering errors', () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    )

    expect(
      screen.getByRole('alert'),
    ).toBeInTheDocument()
  })

  it('provides a reload option', () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    )

    expect(
      screen.getByRole('button', {
        name: /Reload Page/i,
      }),
    ).toBeInTheDocument()
  })

  it('provides a dashboard recovery link', () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    )

    expect(
      screen.getByRole('link', {
        name: /Dashboard/i,
      }),
    ).toHaveAttribute('href', '/')
  })
})