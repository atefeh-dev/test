import {
  AxiosError,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'

export interface MockRequest {
  /** The groups of the matched path, in order: `workspaces/:slug/dashboard` gives `[slug]`. */
  params: string[]
  query: Record<string, unknown>
  body: unknown
}

export type MockHandler = (request: MockRequest) => unknown

export interface MockRoute {
  method: 'get' | 'post' | 'put' | 'delete'
  /** The path without a leading slash or a query. Matched whole. */
  path: RegExp
  handler: MockHandler
  /** Answer 401 without a token, as the backend does. Defaults to true. */
  protected?: boolean
}

/** A failure the backend would answer, thrown by a handler. */
export class MockFailure extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

export interface MockOptions {
  routes: MockRoute[]
  /** What an unknown request answers, so a page that is not mocked renders empty rather than broken. */
  fallback: (method: MockRoute['method']) => unknown
  /** Milliseconds each answer takes, so loading states are seen. */
  delay: number
  onUnhandled?: (method: string, path: string) => void
}

const parseBody = (data: unknown): unknown => {
  if (typeof data !== 'string') return data

  try {
    return JSON.parse(data)
  } catch {
    return data
  }
}

const respond = (config: InternalAxiosRequestConfig, status: number, data: unknown) => {
  const response: AxiosResponse = { data, status, statusText: String(status), headers: {}, config }

  if (status < 400) return Promise.resolve(response)

  const code = status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST

  return Promise.reject(
    new AxiosError(`Request failed with status code ${status}`, code, config, null, response),
  )
}

export function createMockAdapter({
  routes,
  fallback,
  delay,
  onUnhandled,
}: MockOptions): AxiosAdapter {
  return async (config) => {
    const method = (config.method ?? 'get').toLowerCase() as MockRoute['method']
    const path = (config.url ?? '').split('?')[0]!.replace(/^\/+/, '')

    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay))

    for (const route of routes) {
      const match = route.method === method ? route.path.exec(path) : null

      if (!match) continue

      if (route.protected !== false && !config.headers.Authorization) {
        return respond(config, 401, { message: 'Unauthenticated.' })
      }

      try {
        const data = route.handler({
          params: match.slice(1),
          query: (config.params as Record<string, unknown> | undefined) ?? {},
          body: parseBody(config.data),
        })

        return respond(config, 200, data)
      } catch (error) {
        if (error instanceof MockFailure)
          return respond(config, error.status, { message: error.message })
        throw error
      }
    }

    onUnhandled?.(method, path)

    return respond(config, 200, fallback(method))
  }
}
