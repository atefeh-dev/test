import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api, configureApi, http } from './client'
import { ApiError } from './errors'

const unauthorized = vi.fn()
let lastRequest: InternalAxiosRequestConfig | undefined
let status = 200

beforeEach(() => {
  unauthorized.mockClear()
  status = 200
  lastRequest = undefined
  configureApi({ getToken: () => null, getLocale: () => 'fa', onUnauthorized: unauthorized })

  http.defaults.adapter = async (request) => {
    lastRequest = request
    const response = { data: { ok: true }, status, statusText: '', headers: {}, config: request }
    if (status >= 400) {
      throw new AxiosError(
        'failed',
        'ERR_BAD_REQUEST',
        request,
        {},
        { ...response, data: { message: 'No' } },
      )
    }
    return response
  }
})

describe('api client', () => {
  it('sends the token and locale and unwraps response data', async () => {
    configureApi({ getToken: () => 'abc' })

    await expect(api.get('ping')).resolves.toEqual({ ok: true })
    expect(lastRequest?.headers.Authorization).toBe('Bearer abc')
    expect(lastRequest?.headers['Accept-Language']).toBe('fa')
  })

  it('rejects with ApiError and signals 401s only when credentials were sent', async () => {
    status = 401

    await expect(api.get('ping')).rejects.toBeInstanceOf(ApiError)
    expect(unauthorized).not.toHaveBeenCalled()

    configureApi({ getToken: () => 'abc' })
    await expect(api.get('ping')).rejects.toMatchObject({ status: 401, message: 'No' })
    expect(unauthorized).toHaveBeenCalledOnce()
  })

  it('does not signal other statuses', async () => {
    configureApi({ getToken: () => 'abc' })
    status = 500

    await expect(api.get('ping')).rejects.toMatchObject({ status: 500 })
    expect(unauthorized).not.toHaveBeenCalled()
  })
})
