import type { LocationQuery } from 'vue-router'

export const REDIRECT_QUERY = 'redirect'

export const safeRedirect = (query: LocationQuery): string | null => {
  const target = query[REDIRECT_QUERY]

  return typeof target === 'string' && target.startsWith('/') && !target.startsWith('//')
    ? target
    : null
}
