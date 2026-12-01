import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import CustomerForm from '../../features/prediction/CustomerForm'
import { defaultCustomerValues } from '../../features/prediction/customer.defaults'

describe('CustomerForm Integration', () => {
  it('renders the default customer values', () => {
    render(<CustomerForm onSubmit={vi.fn()} />)

    expect(
      screen.getByDisplayValue('24'),
    ).toBeInTheDocument()

    expect(
      screen.getByDisplayValue('85.5'),
    ).toBeInTheDocument()

    expect(
      screen.getByDisplayValue('2052'),
    ).toBeInTheDocument()
  })

  it('submits valid customer information', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<CustomerForm onSubmit={onSubmit} />)

    await user.click(
      screen.getByRole('button', {
        name: 'Predict Customer Churn',
      }),
    )

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })

    expect(onSubmit.mock.calls[0][0]).toEqual(
      defaultCustomerValues,
    )
  })

  it('rejects negative tenure', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<CustomerForm onSubmit={onSubmit} />)

    const tenure = screen.getByDisplayValue('24')

    await user.clear(tenure)
    await user.type(tenure, '-1')

    await user.click(
      screen.getByRole('button', {
        name: 'Predict Customer Churn',
      }),
    )

    expect(
      await screen.findByText('Tenure cannot be negative'),
    ).toBeInTheDocument()

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('rejects tenure above 72 months', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<CustomerForm onSubmit={onSubmit} />)

    const tenure = screen.getByDisplayValue('24')

    await user.clear(tenure)
    await user.type(tenure, '73')

    await user.click(
      screen.getByRole('button', {
        name: 'Predict Customer Churn',
      }),
    )

    expect(
      await screen.findByText(
        'Tenure cannot exceed 72 months',
      ),
    ).toBeInTheDocument()

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('disables inputs during prediction', () => {
    render(
      <CustomerForm
        onSubmit={vi.fn()}
        isPending={true}
      />,
    )

    expect(
      screen.getByDisplayValue('24'),
    ).toBeDisabled()

    expect(
      screen.getByDisplayValue('85.5'),
    ).toBeDisabled()
  })

  it('supports a custom submit label', () => {
    render(
      <CustomerForm
        onSubmit={vi.fn()}
        submitLabel="Generate SHAP Explanation"
      />,
    )

    expect(
      screen.getByRole('button', {
        name: 'Generate SHAP Explanation',
      }),
    ).toBeInTheDocument()
  })
})