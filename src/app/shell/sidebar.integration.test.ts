import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import Cookies from 'js-cookie'
import { flushPromises } from '@vue/test-utils'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Router } from 'vue-router'
import { bootstrap } from '@/app/bootstrap'
import { http } from '@/core/api/client'
import en from '@/core/locales/en.json'
import product from '@product/product'

// A regular (not master) user opens Doclast: the real product, router, guards and stores, with
// only the backend faked.
const user = {
  id: 'u1',
  first_name: 'Ali',
  last_name: 'Hariri',
  full_name: 'Ali Hariri',
  is_master: false,
  selected_workspace_id: 'w1',
  profile_completed_at: '2024-01-01',
}

const list = { id: 'l1', slug: 'people', name: 'People', is_active: true, fields: [] }

const respond = (request: InternalAxiosRequestConfig) => {
  const url = request.url ?? ''
  const method = (request.method ?? 'get').toLowerCase()

  if (url.endsWith('/dashboard') || url === 'workspaces/dashboard') {
    return {
      user,
      workspaces: [{ id: 'w1', name: 'One', slug: 'one', created_at: '', updated_at: '' }],
    }
  }
  if (url.endsWith('/with-fields')) return { data: [list] }
  if (url.endsWith('/statistics'))
    return { companies_count: 0, people_count: 0, documents_count: 0, templates_count: 0 }
  if (method === 'get' && url === 'workspaces/one/documents')
    return { data: [], meta: { current_page: 1, per_page: 15, total: 0 } }

  throw new AxiosError(
    'Not found',
    'ERR_BAD_REQUEST',
    request,
    {},
    {
      status: 404,
      statusText: 'Not Found',
      data: { message: `No fake for ${method} ${url}` },
      headers: {},
      config: request,
    },
  )
}

let router: Router

const until = (check: () => unknown) =>
  vi.waitFor(() => expect(check()).toBeTruthy(), { timeout: 3000 })

const texts = (selector: string) =>
  [...document.querySelectorAll(selector)].map((element) => element.textContent?.trim())
const link = (text: string) =>
  [...document.querySelectorAll('nav a')].find((a) => a.textContent?.trim() === text)
const button = (label: string) =>
  document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)

beforeAll(async () => {
  localStorage.clear()
  Cookies.set('doc_ack', 'token')
  http.defaults.adapter = async (request) => ({
    data: respond(request),
    status: 200,
    statusText: 'OK',
    headers: {},
    config: request,
  })

  document.body.innerHTML = '<div id="app"></div>'
  window.location.hash = '#/'
  ;({ router } = await bootstrap(product))
  await flushPromises()
  await until(() => document.querySelector('.ui-sidebar'))
  await until(() => link('People'))
})

afterAll(() => Cookies.remove('doc_ack'))

describe('the sidebar for a regular user in Doclast', () => {
  it('lands on the workspace dashboard inside the app layout', () => {
    expect(window.location.hash).toBe('#/workspace/one')
    expect(document.querySelector('.ui-app-layout > .ui-sidebar')).not.toBeNull()
    expect(document.querySelector('.ui-app-layout > main.ui-app-layout__content')).not.toBeNull()
    expect(document.querySelector('.ui-sidebar--collapsed')).toBeNull()
    expect(document.querySelector('.ui-sidebar-layout')).toBeNull()
  })

  it('lists exactly what a regular user may open, in order, each with an icon', () => {
    const main = texts('.ui-sidebar__menu nav a')

    expect(main).toHaveLength(4)
    expect(main[0]).toBe('Start Here')
    expect(main[3]).toBe('People')
    expect(main.every((text) => text && !text.includes('.'))).toBe(true)
    expect(
      [...document.querySelectorAll('.ui-sidebar__menu nav a')].every((a) =>
        a.querySelector('svg'),
      ),
    ).toBe(true)
  })

  it('shows the user and the exit in the footer, and nothing reserved for master users', () => {
    expect(texts('.ui-sidebar__footer a .ui-sidebar-profile__name')).toEqual(['Ali Hariri'])
    expect(button(en.nav.sign_out)).not.toBeNull()
    expect(button(en.nav.management)).toBeNull()
    expect(link('Master Dynamic Lists')).toBeUndefined()
    expect(texts('.ui-sidebar__menu nav a')).not.toContain('Templates')
  })

  it('marks the current page and follows navigation', async () => {
    const current = () => texts('nav a[aria-current="page"]')

    // Start Here comes first; the app still lands on the dashboard, the entry after it.
    expect(current()).toEqual([texts('.ui-sidebar__menu nav a')[1]])

    await link(texts('.ui-sidebar__menu nav a')[2]!)!.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    )
    await until(() => window.location.hash === '#/workspace/one/documents')

    expect(current()).toEqual([texts('.ui-sidebar__menu nav a')[2]])
  })

  it('keeps master-only pages out of reach even by address', async () => {
    await router.push('/admin/dynamic-lists')
    await flushPromises()

    expect(document.querySelector('.ui-sidebar-layout')).toBeNull()
    expect(window.location.hash).not.toContain('/admin')
  })

  it('collapses to icons, still names every link, and remembers the choice', async () => {
    const names = texts('.ui-sidebar__menu nav a')

    button(en.nav.collapse_sidebar)!.click()
    await until(() => document.querySelector('.ui-sidebar--collapsed'))

    // A group of records folds into its icon in the narrow rail, so its lists are not in it.
    expect(document.querySelector('.ui-sidebar-group--collapsed')).not.toBeNull()
    expect(texts('.ui-sidebar__menu nav a')).toEqual(names.filter((name) => name !== 'People'))
    expect(
      document.querySelector('.ui-sidebar__menu nav a.ui-sidebar-item--collapsed'),
    ).not.toBeNull()
    expect(button(en.nav.collapse_sidebar)).toBeNull()
    expect(JSON.parse(localStorage.getItem('app.settings')!).sidebarCollapsed).toBe(true)

    // One toggle stays in place and only its label changes, so focus is never lost.
    button(en.nav.expand_sidebar)!.click()
    await until(() => !document.querySelector('.ui-sidebar--collapsed'))

    expect(button(en.nav.collapse_sidebar)).not.toBeNull()
  })

  it('signs out from the sidebar', async () => {
    button(en.nav.sign_out)!.click()
    await until(() => window.location.hash.includes('/auth'))

    expect(document.querySelector('.ui-sidebar')).toBeNull()
  })
})
