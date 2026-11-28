import { AxiosError, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { ApiError, toApiError } from './errors'

const httpError = (status: number, data: unknown) =>
  new AxiosError('failed', 'ERR_BAD_REQUEST', undefined, {}, {
    status,
    statusText: 'Status',
    data,
    headers: {},
    config: {},
  } as AxiosResponse)

describe('toApiError', () => {
  it('uses the server message and collects field errors', () => {
    const error = toApiError(
      httpError(422, {
        message: 'Invalid',
        errors: { email: ['Taken'], code: ['Wrong', 'Short'] },
      }),
    )

    expect(error.kind).toBe('http')
    expect(error.status).toBe(422)
    expect(error.message).toBe('Invalid')
    expect(error.fieldError('email')).toBe('Taken')
    expect(error.fieldErrors.code).toEqual(['Wrong', 'Short'])
  })

  it('falls back to the first field error, then the status text', () => {
    expect(toApiError(httpError(422, { errors: { email: ['Taken'] } })).message).toBe('Taken')
    expect(toApiError(httpError(500, {})).message).toBe('Status')
  })

  it('marks responses without a body as network errors', () => {
    const error = toApiError(new AxiosError('Network Error', 'ERR_NETWORK', undefined, {}))

    expect(error.kind).toBe('network')
    expect(error.status).toBeNull()
  })

  it('wraps unknown values and keeps ApiError instances', () => {
    const existing = new ApiError('x', 'http', 404)

    expect(toApiError(existing)).toBe(existing)
    expect(toApiError('boom').kind).toBe('unknown')
  })
})
