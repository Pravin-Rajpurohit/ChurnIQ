export function formatPercentage(
  value: number,
  decimals = 2,
): string {
  return `${(value * 100).toFixed(decimals)}%`
}

export function formatDecimal(
  value: number,
  decimals = 4,
): string {
  return value.toFixed(decimals)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

export function formatFeatureName(feature: string): string {
  return feature
    .replace(/^(cat__|num__)/, '')
    .replace(/_/g, ' - ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}