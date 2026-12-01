import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import BatchUpload from '../../features/batch/BatchUpload'

function getFileInput(container: HTMLElement) {
  return container.querySelector(
    'input[type="file"]',
  ) as HTMLInputElement
}

describe('BatchUpload Integration', () => {
  it('renders the upload interface', () => {
    render(<BatchUpload onSubmit={vi.fn()} />)

    expect(
      screen.getByText('Drag and drop your CSV file'),
    ).toBeInTheDocument()
  })

  it('disables submission without a file', () => {
    render(<BatchUpload onSubmit={vi.fn()} />)

    expect(
      screen.getByRole('button', {
        name: 'Run Batch Prediction',
      }),
    ).toBeDisabled()
  })

  it('accepts a valid CSV file', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <BatchUpload onSubmit={vi.fn()} />,
    )

    const file = new File(
      ['customerID,tenure\nCUST-001,24'],
      'customers.csv',
      { type: 'text/csv' },
    )

    await user.upload(getFileInput(container), file)

    expect(
      screen.getByText('customers.csv'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Run Batch Prediction',
      }),
    ).toBeEnabled()
  })

  it('submits the selected CSV file', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    const { container } = render(
      <BatchUpload onSubmit={onSubmit} />,
    )

    const file = new File(
      ['customerID,tenure\nCUST-001,24'],
      'customers.csv',
      { type: 'text/csv' },
    )

    await user.upload(getFileInput(container), file)

    await user.click(
      screen.getByRole('button', {
        name: 'Run Batch Prediction',
      }),
    )

    expect(onSubmit).toHaveBeenCalledWith(file)
  })

  it('rejects unsupported file extensions', async () => {
    const user = userEvent.setup({
      applyAccept: false,
    })

    const { container } = render(
      <BatchUpload onSubmit={vi.fn()} />,
    )

    const file = new File(
      ['Invalid file'],
      'customers.txt',
      { type: 'text/plain' },
    )

    await user.upload(getFileInput(container), file)

    expect(
      screen.getByText('Only CSV files are supported.'),
    ).toBeInTheDocument()
  })

  it('rejects empty CSV files', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <BatchUpload onSubmit={vi.fn()} />,
    )

    const file = new File([], 'empty.csv', {
      type: 'text/csv',
    })

    await user.upload(getFileInput(container), file)

    expect(
      screen.getByText('The selected file is empty.'),
    ).toBeInTheDocument()
  })

  it('rejects files exceeding 5 MB', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <BatchUpload onSubmit={vi.fn()} />,
    )

    const file = new File(
      [new Uint8Array(5 * 1024 * 1024 + 1)],
      'large.csv',
      { type: 'text/csv' },
    )

    await user.upload(getFileInput(container), file)

    expect(
      screen.getByText('File size must not exceed 5 MB.'),
    ).toBeInTheDocument()
  })

  it('removes the selected file', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <BatchUpload onSubmit={vi.fn()} />,
    )

    const file = new File(
      ['customerID,tenure\nCUST-001,24'],
      'customers.csv',
      { type: 'text/csv' },
    )

    await user.upload(getFileInput(container), file)

    await user.click(
      screen.getByRole('button', {
        name: 'Remove selected file',
      }),
    )

    expect(
      screen.queryByText('customers.csv'),
    ).not.toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Run Batch Prediction',
      }),
    ).toBeDisabled()
  })

  it('disables file selection during processing', () => {
    render(
      <BatchUpload
        onSubmit={vi.fn()}
        isPending={true}
      />,
    )

    expect(
      screen.getByRole('button', {
        name: 'Browse Files',
      }),
    ).toBeDisabled()
  })
})