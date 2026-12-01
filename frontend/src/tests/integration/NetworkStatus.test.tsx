import {
  describe,
  it,
  expect,
  vi,
  afterEach,
} from 'vitest'

import {
  render,
  screen,
  act,
} from '@testing-library/react'

import NetworkStatus from '../../components/ui/NetworkStatus'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('NetworkStatus', () => {
  it('does not display a warning when online', () => {
    vi.spyOn(navigator, 'onLine', 'get')
      .mockReturnValue(true)

    render(<NetworkStatus />)

    expect(
      screen.queryByRole('alert'),
    ).not.toBeInTheDocument()
  })

  it('displays a warning when offline', () => {
    vi.spyOn(navigator, 'onLine', 'get')
      .mockReturnValue(false)

    render(<NetworkStatus />)

    expect(
      screen.getByRole('alert'),
    ).toHaveTextContent(/currently offline/i)
  })

  it('responds to network disconnection', () => {
    const online = vi.spyOn(
      navigator,
      'onLine',
      'get',
    ).mockReturnValue(true)

    render(<NetworkStatus />)

    act(() => {
      online.mockReturnValue(false)
      window.dispatchEvent(new Event('offline'))
    })

    expect(
      screen.getByRole('alert'),
    ).toBeInTheDocument()
  })

  it('removes the warning after reconnection', () => {
    const online = vi.spyOn(
      navigator,
      'onLine',
      'get',
    ).mockReturnValue(false)

    render(<NetworkStatus />)

    act(() => {
      online.mockReturnValue(true)
      window.dispatchEvent(new Event('online'))
    })

    expect(
      screen.queryByRole('alert'),
    ).not.toBeInTheDocument()
  })

  it('removes event listeners on unmount', () => {
    const removeListener = vi.spyOn(
      window,
      'removeEventListener',
    )

    const { unmount } = render(<NetworkStatus />)

    unmount()

    expect(removeListener).toHaveBeenCalledWith(
      'online',
      expect.any(Function),
    )

    expect(removeListener).toHaveBeenCalledWith(
      'offline',
      expect.any(Function),
    )
  })
})