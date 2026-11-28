import axios, { type AxiosRequestConfig } from 'axios'
import { config } from '../config/env'
import { toApiError, type ApiError } from './errors'

interface ApiHooks {
  getToken: () => string | null
  getLocale: () => string
  onUnauthorized: (error: ApiError) => void
}

let hooks: ApiHooks = {
  getToken: () => null,
  getLocale: () => 'en',
  onUnauthorized: () => {},
}

export const configureApi = (next: Partial<ApiHooks>) => {
  hooks = { ...hooks, ...next }
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` })

export const http = axios.create({
  baseURL: config.apiUrl,
  timeout: 100_000,
  headers: { Accept: 'application/json' },
})

http.interceptors.request.use((request) => {
  const token = hooks.getToken()

  if (token && !request.headers.Authorization) {
    request.headers.Authorization = bearer(token).Authorization
  }
  request.headers['Accept-Language'] = hooks.getLocale()

  return request
})

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error)
    const hadCredentials = Boolean(axios.isAxiosError(error) && error.config?.headers.Authorization)

    if (apiError.status === 401 && hadCredentials) hooks.onUnauthorized(apiError)

    return Promise.reject(apiError)
  },
)

export const api = {
  get: <T>(url: string, options?: AxiosRequestConfig) =>
    http.get<T>(url, options).then((response) => response.data),
  post: <T = void>(url: string, body?: unknown, options?: AxiosRequestConfig) =>
    http.post<T>(url, body, options).then((response) => response.data),
  put: <T = void>(url: string, body?: unknown, options?: AxiosRequestConfig) =>
    http.put<T>(url, body, options).then((response) => response.data),
  delete: <T = void>(url: string, options?: AxiosRequestConfig) =>
    http.delete<T>(url, options).then((response) => response.data),
}
