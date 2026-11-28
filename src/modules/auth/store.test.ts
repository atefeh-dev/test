import Cookies from 'js-cookie'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authApi } from './api'
import { useAuthStore } from './store'
import type { User } from './types'

vi.mock('./api', () => ({ authApi: { logout: vi.fn(() => Promise.resolve()) } }))

const user = { id: '1', is_master: true } as User

beforeEach(() => {
  Cookies.remove('doc_ack')
  sessionStorage.clear()
  vi.clearAllMocks()
  setActivePinia(createPinia())
})

describe('auth store', () => {
  it('persists the token on sign in and clears pending profile state', () => {
    const auth = useAuthStore()
    auth.startProfileCompletion({ token: 'pending', contact: 'a@b.c' })

    auth.signIn('token', user)

    expect(Cookies.get('doc_ack')).toBe('token')
    expect(auth.isAuthenticated).toBe(true)
    expect(auth.isMaster).toBe(true)
    expect(auth.pending).toBeNull()
    expect(sessionStorage.length).toBe(0)
  })

  it('keeps the pending profile separate from the session', () => {
    const auth = useAuthStore()

    auth.startProfileCompletion({ token: 'pending', contact: 'a@b.c' })

    expect(auth.isAuthenticated).toBe(false)
    expect(Cookies.get('doc_ack')).toBeUndefined()
    expect(setActivePinia(createPinia()) && useAuthStore().pending?.token).toBe('pending')
  })

  it('signs out locally and notifies the server with the previous token', () => {
    const auth = useAuthStore()
    auth.signIn('token', user)

    auth.signOut()

    expect(auth.isAuthenticated).toBe(false)
    expect(auth.user).toBeNull()
    expect(Cookies.get('doc_ack')).toBeUndefined()
    expect(authApi.logout).toHaveBeenCalledWith('token')
  })

  it('skips the server call when signing out after a 401', () => {
    const auth = useAuthStore()
    auth.signIn('token', user)

    auth.signOut({ remote: false })

    expect(authApi.logout).not.toHaveBeenCalled()
  })
})
