import { defaultCustomerValues } from '../features/prediction/customer.defaults'

type CsvValue =
  | string
  | number
  | boolean
  | null
  | undefined

function escapeCsvValue(value: CsvValue): string {
  let text = String(value ?? '')

  // Protect spreadsheet applications against
  // formula injection from untrusted string values.

  if (
    typeof value === 'string' &&
    /^[\s]*[=+\-@]|^[\t\r\n]/.test(text)
  ) {
    text = `'${text}`
  }

  return `"${text.replace(/"/g, '""')}"`
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: CsvValue[][],
): void {
  const csvContent = [
    headers.map(escapeCsvValue).join(','),
    ...rows.map((row) =>
      row.map(escapeCsvValue).join(','),
    ),
  ].join('\r\n')

  const blob = new Blob([csvContent], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')

  link.href = url
  link.download = filename

  document.body.appendChild(link)
  link.click()
  link.remove()

  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 1000)
}

export function downloadCustomerTemplate(): void {
  const headers = [
    'customerID',
    ...Object.keys(defaultCustomerValues),
  ]

  const sampleRow = [
    'CUST-001',
    ...Object.values(defaultCustomerValues),
  ]

  downloadCsv(
    'churniq_customer_template.csv',
    headers,
    [sampleRow],
  )
}