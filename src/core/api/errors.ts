import { isAxiosError } from 'axios'

export type ApiErrorKind = 'network' | 'http' | 'unknown'

export class ApiError extends Error {
  constructor(
    message: string,
    readonly kind: ApiErrorKind,
    readonly status: number | null = null,
    readonly fieldErrors: Record<string, string[]> = {},
  ) {
    super(message)
    this.name = 'ApiError'
  }

  fieldError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0]
  }
}

interface ErrorBody {
  message?: unknown
  error?: unknown
  errors?: unknown
}

const asFieldErrors = (errors: unknown): Record<string, string[]> => {
  if (!errors || typeof errors !== 'object') return {}

  return Object.fromEntries(
    Object.entries(errors).flatMap(([field, messages]) =>
      Array.isArray(messages) ? [[field, messages.map(String)]] : [],
    ),
  )
}

const firstText = (...values: unknown[]): string | undefined =>
  values.find((value): value is string => typeof value === 'string' && value.length > 0)

export const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error

  if (isAxiosError(error)) {
    if (!error.response) {
      return new ApiError(error.message, error.request ? 'network' : 'unknown')
    }

    const { status, statusText, data } = error.response
    const body: ErrorBody = typeof data === 'object' && data !== null ? data : {}
    const fieldErrors = asFieldErrors(body.errors)
    const firstFieldError = Object.values(fieldErrors)[0]?.[0]
    const message = firstText(
      body.message,
      body.error,
      firstFieldError,
      typeof data === 'string' ? data : undefined,
      statusText,
    )

    return new ApiError(message ?? `Error ${status}`, 'http', status, fieldErrors)
  }

  return new ApiError(error instanceof Error ? error.message : String(error), 'unknown')
}
