import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest'

import {
  downloadCsv,
  downloadCustomerTemplate,
} from '../../utils/csv'

const createObjectURL = vi.fn<(blob: Blob) => string>(
  () => 'blob:test-csv',
)
const revokeObjectURL = vi.fn()

function readBlob(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)

    reader.readAsText(blob)
  })
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout'],
  })

  vi.stubGlobal('URL', {
    createObjectURL,
    revokeObjectURL,
  })

  vi.spyOn(
    HTMLAnchorElement.prototype,
    'click',
  ).mockImplementation(() => {})
})

afterEach(() => {
  vi.runAllTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('CSV Utilities', () => {
  it('creates a downloadable CSV file', () => {
    downloadCsv(
      'customers.csv',
      ['Customer', 'Probability'],
      [['CUST-001', 0.47]],
    )

    expect(createObjectURL).toHaveBeenCalledWith(
      expect.any(Blob),
    )

    expect(
      HTMLAnchorElement.prototype.click,
    ).toHaveBeenCalledTimes(1)
  })

  it('generates valid CSV content', async () => {
    downloadCsv(
      'customers.csv',
      ['Customer', 'Probability'],
      [['CUST-001', 0.47]],
    )

    const blob = createObjectURL.mock.calls[0][0] as Blob
    const content = await readBlob(blob)

    expect(content).toContain('"Customer","Probability"')
    expect(content).toContain('"CUST-001","0.47"')
  })

  it('escapes commas and quotation marks', async () => {
    downloadCsv(
      'test.csv',
      ['Name'],
      [['Customer, "Premium"']],
    )

    const blob = createObjectURL.mock.calls[0][0] as Blob
    const content = await readBlob(blob)

    expect(content).toContain(
      '"Customer, ""Premium"""',
    )
  })

  it('protects against CSV formula injection', async () => {
    downloadCsv(
      'test.csv',
      ['Value'],
      [['=1+1'], ['+123'], ['-123'], ['@SUM(A1)']],
    )

    const blob = createObjectURL.mock.calls[0][0] as Blob
    const content = await readBlob(blob)

    expect(content).toContain("'=1+1")
    expect(content).toContain("'+123")
    expect(content).toContain("'-123")
    expect(content).toContain("'@SUM(A1)")
  })

  it('handles missing values', async () => {
    downloadCsv(
      'test.csv',
      ['A', 'B'],
      [[null, undefined]],
    )

    const blob = createObjectURL.mock.calls[0][0] as Blob
    const content = await readBlob(blob)

    expect(content).toContain('"",""')
  })

  it('releases the temporary object URL', () => {
    downloadCsv('test.csv', ['A'], [['Value']])

    vi.runAllTimers()

    expect(revokeObjectURL).toHaveBeenCalledWith(
      'blob:test-csv',
    )
  })

  it('generates the customer CSV template', async () => {
    downloadCustomerTemplate()

    const blob = createObjectURL.mock.calls[0][0] as Blob
    const content = await readBlob(blob)

    expect(content).toContain('customerID')
    expect(content).toContain('CUST-001')
    expect(content).toContain('tenure')
    expect(content).toContain('MonthlyCharges')
    expect(content).toContain('TotalCharges')
  })
})