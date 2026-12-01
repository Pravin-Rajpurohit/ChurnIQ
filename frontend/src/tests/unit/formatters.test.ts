import { describe, it, expect } from 'vitest'

import {
  formatPercentage,
  formatDecimal,
  formatNumber,
  formatFeatureName,
  formatDate,
} from '../../utils/formatters'

describe('formatPercentage', () => {
  it('formats probability as percentage', () => {
    expect(formatPercentage(0.471413)).toBe('47.14%')
  })

  it('handles zero', () => {
    expect(formatPercentage(0)).toBe('0.00%')
  })

  it('handles one', () => {
    expect(formatPercentage(1)).toBe('100.00%')
  })

  it('supports custom decimal precision', () => {
    expect(formatPercentage(0.32, 0)).toBe('32%')
  })
})

describe('formatDecimal', () => {
  it('formats decimal values', () => {
    expect(formatDecimal(0.1347307)).toBe('0.1347')
  })

  it('handles negative values', () => {
    expect(formatDecimal(-0.123456)).toBe('-0.1235')
  })

  it('supports custom precision', () => {
    expect(formatDecimal(0.123456, 2)).toBe('0.12')
  })
})

describe('formatNumber', () => {
  it('formats large numbers with separators', () => {
    expect(formatNumber(10000)).toBe('10,000')
  })

  it('handles zero', () => {
    expect(formatNumber(0)).toBe('0')
  })
})

describe('formatFeatureName', () => {
  it('removes numerical feature prefix', () => {
    expect(formatFeatureName('num__tenure')).toBe('tenure')
  })

  it('formats encoded categorical features', () => {
    expect(
      formatFeatureName('cat__Contract_Month-to-month'),
    ).toBe('Contract - Month-to-month')
  })

  it('formats camel case feature names', () => {
    expect(
      formatFeatureName('MonthlyCharges'),
    ).toBe('Monthly Charges')
  })
})

describe('formatDate', () => {
  it('formats an ISO date', () => {
    expect(
      formatDate('2026-11-30T12:00:00Z'),
    ).toBe('30 Nov 2026')
  })
})