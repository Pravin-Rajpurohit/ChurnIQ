import { describe, it, expect } from 'vitest'

import { customerSchema } from '../../schemas/customer.schema'
import { defaultCustomerValues } from '../../features/prediction/customer.defaults'

describe('Customer Schema Validation', () => {
  it('accepts valid customer information', () => {
    const result = customerSchema.safeParse(defaultCustomerValues)

    expect(result.success).toBe(true)
  })

  it('rejects invalid gender', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      gender: 'Invalid',
    })

    expect(result.success).toBe(false)
  })

  it('rejects invalid senior citizen value', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      SeniorCitizen: 2,
    })

    expect(result.success).toBe(false)
  })

  it.each([-1, 73, 12.5])(
    'rejects invalid tenure: %s',
    (tenure) => {
      const result = customerSchema.safeParse({
        ...defaultCustomerValues,
        tenure,
      })

      expect(result.success).toBe(false)
    },
  )

  it.each([0, 72])(
    'accepts valid boundary tenure: %s',
    (tenure) => {
      const result = customerSchema.safeParse({
        ...defaultCustomerValues,
        tenure,
      })

      expect(result.success).toBe(true)
    },
  )

  it('rejects negative monthly charges', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      MonthlyCharges: -100,
    })

    expect(result.success).toBe(false)
  })

  it('rejects negative total charges', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      TotalCharges: -500,
    })

    expect(result.success).toBe(false)
  })

  it('rejects invalid contract type', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      Contract: 'Five year',
    })

    expect(result.success).toBe(false)
  })

  it('rejects inconsistent phone service', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      PhoneService: 'No',
      MultipleLines: 'Yes',
    })

    expect(result.success).toBe(false)
  })

  it('accepts consistent inactive phone service', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      PhoneService: 'No',
      MultipleLines: 'No phone service',
    })

    expect(result.success).toBe(true)
  })

  it('rejects inactive phone status for active service', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      PhoneService: 'Yes',
      MultipleLines: 'No phone service',
    })

    expect(result.success).toBe(false)
  })

  it('rejects inconsistent internet services', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      InternetService: 'No',
      StreamingTV: 'Yes',
    })

    expect(result.success).toBe(false)
  })

  it('accepts consistent inactive internet services', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      InternetService: 'No',
      OnlineSecurity: 'No internet service',
      OnlineBackup: 'No internet service',
      DeviceProtection: 'No internet service',
      TechSupport: 'No internet service',
      StreamingTV: 'No internet service',
      StreamingMovies: 'No internet service',
    })

    expect(result.success).toBe(true)
  })

  it('rejects inactive add-ons for active internet', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      InternetService: 'DSL',
      OnlineSecurity: 'No internet service',
    })

    expect(result.success).toBe(false)
  })

  it('rejects unexpected customer fields', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      unknownField: 'unexpected',
    })

    expect(result.success).toBe(false)
  })

  it('rejects missing required fields', () => {
    const result = customerSchema.safeParse({})

    expect(result.success).toBe(false)
  })

  it('rejects NaN numerical values', () => {
    const result = customerSchema.safeParse({
      ...defaultCustomerValues,
      MonthlyCharges: NaN,
    })

    expect(result.success).toBe(false)
  })
})