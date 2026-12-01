export interface ApiErrorDetail {
  field: string
  message: string
  type: string
}

export interface ApiErrorResponse {
  success: false
  error_code: string
  message: string
  request_id?: string | null
  details?: ApiErrorDetail[] | null
}