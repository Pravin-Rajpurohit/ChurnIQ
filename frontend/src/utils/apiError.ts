import axios from 'axios'

import type { ApiErrorResponse } from '../types/api.types'

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (
      error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT'
    ) {
      return 'The request timed out. Please try again.'
    }

    if (!error.response) {
      return 'Unable to connect to the backend. Check your network connection and ensure the API server is running.'
    }

    const status = error.response.status
    const data = error.response.data

    switch (status) {
      case 400:
        return data?.message || 'The submitted request is invalid.'

      case 401:
        return 'Authentication is required.'

      case 403:
        return 'You do not have permission to perform this action.'

      case 404:
        return 'The requested API resource was not found.'

      case 413:
        return 'The uploaded file exceeds the maximum allowed size.'

      case 422: {
        const details = data?.details

        if (Array.isArray(details) && details.length > 0) {
          return details
            .map((detail) =>
              `${detail.field}: ${detail.message}`,
            )
            .join('; ')
        }

        return data?.message || 'Please check the submitted customer information.'
      }

      case 429:
        return 'Too many requests. Please wait before trying again.'

      case 500:
        return 'An internal server error occurred. Please try again.'

      case 502:
      case 503:
      case 504:
        return 'The prediction service is temporarily unavailable. Please try again shortly.'

      default:
        return data?.message || `Request failed with status ${status}.`
    }
  }

  if (error instanceof Error && import.meta.env.DEV) {
    return error.message
  }

  return 'An unexpected error occurred. Please try again.'
}