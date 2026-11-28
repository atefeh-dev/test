import Cookies from 'js-cookie'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoute } from '@/core/router/names'
import { createTestRouter } from '@/test/utils'
import { installAuthGuards } from './guards'
import { AuthRoute } from './names'
import { useAuthStore } from './store'
import type { User } from './types'
import './meta'

vi.mock('./api', () => ({ authApi: { logout: vi.fn(() => Promise.resolve()) } }))

const view = { render: () => null }
const user = (overrides: Partial<User> = {}) =>
  ({ id: '1', is_master: false, ...overrides }) as User

const setup = () => {
  const router = createTestRouter([
    { path: '/login', name: AuthRoute.Login, component: view, meta: { guestOnly: true } },
    {
      path: '/',
      component: view,
      meta: { requiresAuth: true },
      children: [
        { path: '', name: AppRoute.Home, component: view },
        { path: 'admin', name: 'admin', component: view, meta: { requiresMaster: true } },
      ],
    },
  ])
  installAuthGuards(router)
  return router
}

beforeEach(() => {
  Cookies.remove('doc_ack')
  setActivePinia(createPinia())
})

describe('auth guards', () => {
  it('sends anonymous users to login with a redirect target', async () => {
    const router = setup()

    await router.push('/admin')

    expect(router.currentRoute.value.name).toBe(AuthRoute.Login)
    expect(router.currentRoute.value.query.redirect).toBe('/admin')
  })

  it('sends signed-in users away from guest pages', async () => {
    useAuthStore().signIn('token', user())
    const router = setup()

    await router.push('/login')

    expect(router.currentRoute.value.name).toBe(AppRoute.Home)
  })

  it('keeps non-master users out of master routes and lets masters in', async () => {
    const auth = useAuthStore()
    auth.signIn('token', user())
    const router = setup()

    await router.push('/admin')
    expect(router.currentRoute.value.name).toBe(AppRoute.Home)

    auth.setUser(user({ is_master: true }))
    await router.push('/admin')
    expect(router.currentRoute.value.name).toBe('admin')
  })
})
