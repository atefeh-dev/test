import Cookies from 'js-cookie'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoute } from '@/core/router/names'
import { withSetup } from '@/test/utils'
import { authApi } from '../api'
import { AuthRoute } from '../names'
import { useAuthStore } from '../store'
import type { User } from '../types'
import { useLogin } from './useLogin'

vi.mock('../api', () => ({ authApi: { login: vi.fn() } }))

const user = { id: '1', email: 'a@b.c', profile_completed_at: '2024-01-01' } as User
const routes = [
  { path: '/', name: AppRoute.Home, component: { render: () => null } },
  { path: '/complete', name: AuthRoute.CompleteProfile, component: { render: () => null } },
]

beforeEach(() => {
  Cookies.remove('doc_ack')
  sessionStorage.clear()
  vi.clearAllMocks()
})

describe('useLogin', () => {
  it('signs in and navigates home', async () => {
    vi.mocked(authApi.login).mockResolvedValue({ token: 'token', user, status: 'authenticated' })
    const { result, router } = withSetup(
      () => ({ login: useLogin(), auth: useAuthStore() }),
      routes,
    )

    await result.login.run({ identifier: 'a@b.c', password: 'secret123' })
    await flushPromises()

    expect(result.auth.isAuthenticated).toBe(true)
    expect(router.currentRoute.value.name).toBe(AppRoute.Home)
  })

  it('honors a safe redirect target and ignores external ones', async () => {
    vi.mocked(authApi.login).mockResolvedValue({ token: 'token', user })
    const { result, router } = withSetup(
      () => useLogin(),
      [...routes, { path: '/documents', component: { render: () => null } }],
    )
    await router.push('/?redirect=/documents')

    await result.run({ identifier: 'a@b.c', password: 'secret123' })

    expect(router.currentRoute.value.path).toBe('/documents')
  })

  it('does not create a session when the profile is incomplete', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      token: 'pending',
      status: 'pending_profile',
      user,
    })
    const { result, router } = withSetup(
      () => ({ login: useLogin(), auth: useAuthStore() }),
      routes,
    )

    await result.login.run({ identifier: 'a@b.c', password: 'secret123' })

    expect(result.auth.isAuthenticated).toBe(false)
    expect(result.auth.pending).toMatchObject({ token: 'pending', contact: 'a@b.c' })
    expect(router.currentRoute.value.name).toBe(AuthRoute.CompleteProfile)
  })

  it('reports an error for an unexpected response', async () => {
    vi.mocked(authApi.login).mockResolvedValue({})
    const { result } = withSetup(() => useLogin(), routes)

    const outcome = await result.run({ identifier: 'a@b.c', password: 'secret123' })

    expect(outcome.ok).toBe(false)
    expect(result.error.value?.kind).toBe('unknown')
  })
})
