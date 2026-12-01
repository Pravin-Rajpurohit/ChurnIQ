import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import Pagination from '../../components/ui/Pagination'

describe('Pagination', () => {
  it('displays the correct record range', () => {
    render(
      <Pagination
        page={1}
        pageSize={10}
        totalItems={25}
        onPageChange={vi.fn()}
      />,
    )

    expect(
      screen.getByText('Showing 1–10 of 25 records'),
    ).toBeInTheDocument()
  })

  it('displays the correct total pages', () => {
    render(
      <Pagination
        page={1}
        pageSize={10}
        totalItems={25}
        onPageChange={vi.fn()}
      />,
    )

    expect(
      screen.getByText('Page 1 of 3'),
    ).toBeInTheDocument()
  })

  it('disables previous button on the first page', () => {
    render(
      <Pagination
        page={1}
        pageSize={10}
        totalItems={25}
        onPageChange={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('button', {
        name: 'Previous page',
      }),
    ).toBeDisabled()
  })

  it('disables next button on the last page', () => {
    render(
      <Pagination
        page={3}
        pageSize={10}
        totalItems={25}
        onPageChange={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('button', {
        name: 'Next page',
      }),
    ).toBeDisabled()
  })

  it('calls next page callback', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()

    render(
      <Pagination
        page={1}
        pageSize={10}
        totalItems={25}
        onPageChange={onPageChange}
      />,
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Next page',
      }),
    )

    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('calls previous page callback', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()

    render(
      <Pagination
        page={2}
        pageSize={10}
        totalItems={25}
        onPageChange={onPageChange}
      />,
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Previous page',
      }),
    )

    expect(onPageChange).toHaveBeenCalledWith(1)
  })

  it('handles empty datasets', () => {
    render(
      <Pagination
        page={1}
        pageSize={10}
        totalItems={0}
        onPageChange={vi.fn()}
      />,
    )

    expect(
      screen.getByText('Showing 0–0 of 0 records'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Next page' }),
    ).toBeDisabled()

    expect(
      screen.getByRole('button', { name: 'Previous page' }),
    ).toBeDisabled()
  })

  it('handles partially filled last pages', () => {
    render(
      <Pagination
        page={3}
        pageSize={10}
        totalItems={25}
        onPageChange={vi.fn()}
      />,
    )

    expect(
      screen.getByText('Showing 21–25 of 25 records'),
    ).toBeInTheDocument()
  })
})