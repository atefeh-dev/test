import Cookies from 'js-cookie'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/core/api'
import { AppRoute } from '@/core/router/names'
import { AuthRoute, useAuthStore, type User } from '@/modules/auth'
import { installAuthGuards } from '@/modules/auth/guards'
import { createTestRouter } from '@/test/utils'
import { workspaceApi } from './api'
import { installWorkspaceGuard } from './guards'
import { WorkspaceRoute } from './names'
import type { Dashboard } from './types'

vi.mock('./api', () => ({ workspaceApi: { dashboard: vi.fn() } }))
vi.mock('@/modules/auth/api', () => ({ authApi: { logout: vi.fn(() => Promise.resolve()) } }))

const view = { render: () => null }

const dashboard = (overrides: Partial<User> = {}): Dashboard => ({
  user: { id: '1', is_master: false, selected_workspace_id: 'w1', ...overrides } as User,
  workspaces: [{ id: 'w1', name: 'One', slug: 'one', created_at: '', updated_at: '' }],
})

const setup = () => {
  const router = createTestRouter([
    { path: '/login', name: AuthRoute.Login, component: view, meta: { guestOnly: true } },
    {
      path: '/',
      component: view,
      meta: { requiresAuth: true },
      children: [
        { path: '', name: AppRoute.Home, component: view },
        { path: 'workspace/:workspace', name: WorkspaceRoute.Dashboard, component: view },
        { path: 'admin', name: 'admin', component: view, meta: { requiresMaster: true } },
      ],
    },
  ])
  installAuthGuards(router)
  installWorkspaceGuard(router)
  return router
}

beforeEach(() => {
  Cookies.remove('doc_ack')
  vi.clearAllMocks()
  setActivePinia(createPinia())
})

describe('workspace guard', () => {
  it('resolves the home page to the selected workspace dashboard', async () => {
    useAuthStore().signIn('token', dashboard().user)
    vi.mocked(workspaceApi.dashboard).mockResolvedValue(dashboard())
    const router = setup()

    await router.push('/')

    expect(router.currentRoute.value.name).toBe(WorkspaceRoute.Dashboard)
    expect(router.currentRoute.value.params.workspace).toBe('one')
  })

  it('returns to login and signs out when the session is rejected', async () => {
    useAuthStore().signIn('token', dashboard().user)
    vi.mocked(workspaceApi.dashboard).mockRejectedValue(
      new ApiError('Unauthenticated', 'http', 401),
    )
    const router = setup()

    await router.push('/workspace/one')

    expect(router.currentRoute.value.name).toBe(AuthRoute.Login)
    expect(useAuthStore().isAuthenticated).toBe(false)
  })

  it('reloads the workspace when the slug changes', async () => {
    useAuthStore().signIn('token', dashboard().user)
    vi.mocked(workspaceApi.dashboard).mockResolvedValue(dashboard())
    const router = setup()

    await router.push('/workspace/one')
    await router.push('/workspace/other')

    expect(workspaceApi.dashboard).toHaveBeenLastCalledWith('other')
  })

  it('applies the master check after the user has been loaded', async () => {
    const data = dashboard({ is_master: true })
    useAuthStore().signIn('token', { ...data.user, is_master: false })
    vi.mocked(workspaceApi.dashboard).mockResolvedValue(data)
    const router = setup()

    await router.push('/admin')

    expect(router.currentRoute.value.name).toBe('admin')
  })
})
