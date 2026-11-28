import Cookies from 'js-cookie'
import type { PendingProfile } from './types'

const TOKEN_COOKIE = 'doc_ack'
const PENDING_KEY = 'doclast.pending-profile'

export const tokenStorage = {
  get: (): string | null => Cookies.get(TOKEN_COOKIE) ?? null,
  set: (token: string) =>
    Cookies.set(TOKEN_COOKIE, token, {
      expires: 365,
      sameSite: 'lax',
      secure: window.location.protocol === 'https:',
    }),
  clear: () => Cookies.remove(TOKEN_COOKIE),
}

export const pendingStorage = {
  read: (): PendingProfile | null => {
    try {
      const raw = sessionStorage.getItem(PENDING_KEY)
      return raw ? (JSON.parse(raw) as PendingProfile) : null
    } catch {
      return null
    }
  },
  write: (pending: PendingProfile) => {
    try {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending))
    } catch {
      // session storage unavailable — pending state stays in memory
    }
  },
  clear: () => {
    try {
      sessionStorage.removeItem(PENDING_KEY)
    } catch {
      // nothing to clear
    }
  },
}
