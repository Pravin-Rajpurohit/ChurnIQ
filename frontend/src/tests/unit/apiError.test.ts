import { describe, it, expect } from 'vitest'
import { AxiosError } from 'axios'

import { getApiErrorMessage } from '../../utils/apiError'

import type {
  ApiErrorResponse,
} from '../../types/api.types'

function createApiError(
  status: number,
  data?: Partial<ApiErrorResponse>,
) {
  const error = new AxiosError<ApiErrorResponse>(
    'Request failed',
  )

  error.response = {
    status,
    statusText: 'Error',
    headers: {},
    config: {
      headers: error.config?.headers ?? new AxiosError().config?.headers,
    } as NonNullable<typeof error.config>,
    data: {
      success: false,
      error_code: 'TEST_ERROR',
      message: 'Test API error',
      ...data,
    },
  }

  return error
}

describe('API Error Handling', () => {
  it.each(['ECONNABORTED', 'ETIMEDOUT'])(
    'handles timeout error: %s',
    (code) => {
      const error = new AxiosError(
        'Request timeout',
        code,
      )

      expect(getApiErrorMessage(error)).toBe(
        'The request timed out. Please try again.',
      )
    },
  )

  it('handles network connection failures', () => {
    const error = new AxiosError(
      'Network Error',
      'ERR_NETWORK',
    )

    expect(getApiErrorMessage(error)).toContain(
      'Unable to connect to the backend',
    )
  })

  it('handles invalid requests', () => {
    const error = createApiError(400, {
      message: 'Invalid CSV structure',
    })

    expect(getApiErrorMessage(error)).toBe(
      'Invalid CSV structure',
    )
  })

  it.each([
    [401, 'Authentication is required.'],
    [403, 'You do not have permission to perform this action.'],
    [404, 'The requested API resource was not found.'],
    [413, 'The uploaded file exceeds the maximum allowed size.'],
    [429, 'Too many requests. Please wait before trying again.'],
    [500, 'An internal server error occurred. Please try again.'],
  ] as const)(
    'handles HTTP status %s',
    (status, message) => {
      expect(
        getApiErrorMessage(createApiError(status)),
      ).toBe(message)
    },
  )

  it('handles detailed validation errors', () => {
    const error = createApiError(422, {
      details: [
        {
          field: 'tenure',
          message: 'Invalid tenure',
          type: 'value_error',
        },
        {
          field: 'MonthlyCharges',
          message: 'Must be positive',
          type: 'value_error',
        },
      ],
    })

    expect(getApiErrorMessage(error)).toBe(
      'tenure: Invalid tenure; MonthlyCharges: Must be positive',
    )
  })

  it('handles validation errors without details', () => {
    const error = createApiError(422, {
      message: 'Invalid customer information',
      details: null,
    })

    expect(getApiErrorMessage(error)).toBe(
      'Invalid customer information',
    )
  })

  it.each([502, 503, 504])(
    'handles unavailable service: %s',
    (status) => {
      expect(
        getApiErrorMessage(createApiError(status)),
      ).toContain(
        'The prediction service is temporarily unavailable',
      )
    },
  )

  it('handles unexpected HTTP status codes', () => {
    const error = createApiError(418, {
      message: 'Unexpected API response',
    })

    expect(getApiErrorMessage(error)).toBe(
      'Unexpected API response',
    )
  })

  it('handles unknown error values', () => {
    expect(getApiErrorMessage(null)).toBe(
      'An unexpected error occurred. Please try again.',
    )
  })
})