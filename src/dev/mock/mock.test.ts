import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { http } from '@/core/api/client'
import { createNavigation } from '@/core/module'
import { installMockApi } from '.'
import { DEFAULT_ACCOUNT_TYPE } from './account'
import { previewModule } from './preview'

const original = http.defaults.adapter
const auth = { headers: { Authorization: 'Bearer mock-token' } }

describe('mock API', () => {
  const open = (plan?: string) => {
    window.history.replaceState(null, '', plan ? `/?plan=${plan}` : '/')
    installMockApi({ delay: 0, log: false })
  }

  beforeEach(() => {
    sessionStorage.clear()
    open()
  })

  afterEach(() => {
    http.defaults.adapter = original
    window.history.replaceState(null, '', '/')
  })

  it('signs the user in once per tab, so the app opens on a workspace', () => {
    expect(document.cookie).toContain('doc_ack=mock-token')
  })

  it('serves the dashboard the Start Here page greets from', async () => {
    const { data } = await http.get('workspaces/dashboard', auth)

    expect(data.user.first_name).toBe('Ali')
    expect(data.workspaces.map((item: { slug: string }) => item.slug)).toEqual([
      'adobe',
      'northwind',
    ])
    expect(data.user.selected_workspace_id).toBe(data.workspaces[0].id)
  })

  it('selects the workspace named in the path, and 404s an unknown one', async () => {
    const { data } = await http.get('workspaces/northwind/dashboard', auth)

    expect(data.user.selected_workspace_id).toBe('wsp_northwind')
    await expect(http.get('workspaces/nope/dashboard', auth)).rejects.toMatchObject({
      status: 404,
    })
  })

  it('answers 401 without a token, as the backend does', async () => {
    await expect(http.get('workspaces/dashboard')).rejects.toMatchObject({
      status: 401,
    })
  })

  it('serves the Records lists of the sidebar, with their records', async () => {
    const lists = await http.get('workspaces/adobe/dynamic-lists/with-fields', auth)
    const records = await http.get('workspaces/adobe/records', {
      ...auth,
      params: { dynamic_list_id: 'lst_people', per_page: 2 },
    })

    expect(lists.data.data.map((item: { name: string }) => item.name)).toEqual([
      'People',
      'Companies',
      'Products',
      'Services',
      'Government List',
    ])
    expect(records.data.data).toHaveLength(2)
    expect(records.data.meta).toMatchObject({ total: 4, last_page: 2 })
  })

  it('lets any credentials sign in', async () => {
    const { data } = await http.post('auth/login', { identifier: 'x', password: 'y' })

    expect(data).toMatchObject({ status: 'authenticated', token: 'mock-token' })
  })

  it('answers what it has no fixture for with an empty page or an acknowledgement', async () => {
    const page = await http.get('workspaces/adobe/documents', auth)
    const write = await http.post('workspaces/adobe/documents', {}, auth)

    expect(page.data).toMatchObject({ data: [], meta: { total: 0 } })
    expect(write.data).toEqual({})
  })

  describe('account type', () => {
    const me = async () => (await http.get('workspaces/dashboard', auth)).data.user
    const lists = async () =>
      (await http.get('workspaces/adobe/dynamic-lists/with-fields', auth)).data.data.map(
        (item: { name: string }) => item.name,
      )

    it('is explicitly an administrator by default, and only the administrator is a master user', async () => {
      expect(DEFAULT_ACCOUNT_TYPE).toBe('administrator')
      expect(await me()).toMatchObject({
        full_name: 'Ali Hariri',
        account_type: 'administrator',
        is_master: true,
      })

      open('business')
      expect(await me()).toMatchObject({ account_type: 'business', is_master: false })
    })

    it('can be any of the five types through ?plan=, and an unknown one is ignored', async () => {
      for (const plan of ['free', 'lite', 'pro', 'business', 'administrator']) {
        open(plan)
        expect((await me()).account_type).toBe(plan)
      }

      sessionStorage.clear()
      open('platinum')
      expect((await me()).account_type).toBe('administrator')
    })

    it('is remembered by the tab, so navigating does not forget it', async () => {
      open('lite')
      open()

      expect((await me()).account_type).toBe('lite')
    })

    it('opens more Records lists with a bigger plan', async () => {
      open('free')
      expect(await lists()).toEqual(['People', 'Companies'])

      open('lite')
      expect(await lists()).toEqual(['People', 'Companies', 'Products', 'Services'])

      open('pro')
      expect(await lists()).toHaveLength(5)
    })

    it('shows each plan the sidebar entries the design gives it, with the right badges', () => {
      const entries = (plan: string) => {
        open(plan)

        return createNavigation([previewModule])
          .items('main')
          .map((item) => ({
            id: item.id.replace('preview.', ''),
            badge: item.badge?.text ?? item.badge?.label,
          }))
      }
      const ids = (plan: string) => entries(plan).map((entry) => entry.id)

      expect(ids('free')).toEqual(['pinned', 'settings', 'binders', 'financial_documents'])
      expect(ids('lite')).toContain('notifications')
      expect(ids('lite')).toContain('automation')
      expect(ids('lite')).not.toContain('assigned_to_me')
      expect(ids('pro')).toEqual(expect.arrayContaining(['forms', 'insights']))
      expect(ids('pro')).not.toContain('workflows')
      expect(ids('business')).toEqual(expect.arrayContaining(['assigned_to_me', 'workflows']))

      expect(entries('lite').find((entry) => entry.id === 'automation')?.badge).toBe(
        'sidebar.limited',
      )
      expect(entries('pro').find((entry) => entry.id === 'automation')?.badge).toBeUndefined()
      expect(entries('business').find((entry) => entry.id === 'assigned_to_me')?.badge).toBe('16')
      expect(entries('administrator').find((entry) => entry.id === 'forms')?.badge).toBe('6 New')
      expect(entries('administrator').find((entry) => entry.id === 'automation')?.badge).toBe(
        '12 New',
      )
    })
  })
})
