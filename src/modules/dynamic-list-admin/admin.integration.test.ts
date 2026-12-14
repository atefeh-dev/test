import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import Cookies from 'js-cookie'
import { flushPromises } from '@vue/test-utils'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Router } from 'vue-router'
import { bootstrap } from '@/app/bootstrap'
import { http } from '@/core/api/client'
import product from '@product/product'
import { DynamicListAdminRoute } from './names'

const user = {
  id: 'u1',
  is_master: true,
  selected_workspace_id: 'w1',
  profile_completed_at: '2024-01-01',
}
const list = {
  id: 'l1',
  slug: 'people',
  name: 'People',
  is_active: true,
  is_public: false,
  created_at: '2024-03-20T12:00:00Z',
  updated_at: '',
}
const field = {
  id: 'f1',
  key: 'name',
  name: 'Name',
  type: 'text',
  order: 0,
  is_active: true,
  schema: null,
}

const requests: Array<{ method: string; url: string; data: unknown }> = []

const respond = (request: InternalAxiosRequestConfig) => {
  const url = request.url ?? ''
  const method = (request.method ?? 'get').toLowerCase()
  const data = typeof request.data === 'string' ? JSON.parse(request.data) : request.data
  requests.push({ method, url, data })

  if (url.endsWith('/dashboard') || url === 'workspaces/dashboard') {
    return {
      user,
      workspaces: [{ id: 'w1', name: 'One', slug: 'one', created_at: '', updated_at: '' }],
    }
  }
  if (url.endsWith('/with-fields')) return { data: [{ ...list, fields: [field] }] }
  if (url.endsWith('/statistics'))
    return { companies_count: 0, people_count: 0, documents_count: 0, templates_count: 0 }
  if (method === 'get' && url === 'master/dynamic-lists') {
    return { data: [list], meta: { current_page: 1, per_page: 15, total: 1 } }
  }
  if (method === 'get' && url === 'master/dynamic-lists/l1') return { data: list }
  if (method === 'get' && url === 'master/dynamic-lists/l1/dynamic-list-fields')
    return { data: [field] }
  if (method === 'get' && url === 'master/dynamic-lists/active/with-fields') return { data: [list] }
  if (method === 'post' && url === 'master/dynamic-lists/l1/dynamic-list-fields')
    return { id: 'f2' }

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

const change = (selector: string, value: string, event = 'input') => {
  const element = document.querySelector<HTMLInputElement | HTMLSelectElement>(selector)!
  element.value = value
  element.dispatchEvent(new Event(event, { bubbles: true }))
}

beforeAll(async () => {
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
})

afterAll(() => Cookies.remove('doc_ack'))

describe('dynamic list administration, end to end', () => {
  it('shows the admin entry to master users and lists the master lists', async () => {
    const link = (text: string) =>
      [...document.querySelectorAll('nav a')].find((a) => a.textContent?.trim() === text)

    await until(() => document.querySelector('button[aria-label="Administrator"]'))
    // The submenu is beside the rail but closed, and the rail itself does not list the page.
    expect(document.querySelector('.ui-sidebar-panel--open')).toBeNull()
    expect(document.querySelector('.ui-sidebar')!.textContent).not.toContain('Master Dynamic Lists')

    await router.push({ name: DynamicListAdminRoute.Index })
    await until(() => document.querySelector('tbody tr'))

    // Inside the admin area the submenu is open, lists its pages and marks the current one.
    expect(document.querySelector('.ui-sidebar-panel--open')).not.toBeNull()
    expect(link('Master Dynamic Lists')?.getAttribute('aria-current')).toBe('page')

    const cells = [...document.querySelectorAll('tbody td')].map((td) => td.textContent?.trim())
    expect(cells.slice(0, 2)).toEqual(['People', 'people'])
    expect(cells[4]).toBe('2024/03/20')
  })

  it('loads a list with its fields and creates a field with a schema', async () => {
    await router.push({ name: DynamicListAdminRoute.Edit, params: { id: 'l1' } })
    await until(
      () => document.querySelector('h2') && document.querySelectorAll('tbody tr').length === 1,
    )
    ;[...document.querySelectorAll<HTMLButtonElement>('button')]
      .find((b) => b.textContent === 'New Field')!
      .click()
    await until(() => document.querySelector('section input[name="key"]'))

    change('section input[name="key"]', 'email')
    change('section input[name="name"]', 'Email')
    ;[...document.querySelectorAll('fieldset label')]
      .find((l) => l.textContent?.includes('Required'))!
      .querySelector<HTMLInputElement>('input')!
      .click()
    ;[...document.querySelectorAll<HTMLButtonElement>('section form button')]
      .find((b) => b.textContent === 'Create' && b.type === 'submit')!
      .click()

    await until(() =>
      requests.some((r) => r.method === 'post' && r.url.endsWith('/dynamic-list-fields')),
    )

    const post = requests.find((r) => r.method === 'post' && r.url.endsWith('/dynamic-list-fields'))
    expect(post?.data).toEqual({
      key: 'email',
      name: 'Email',
      type: 'text',
      is_active: true,
      schema: { required: true },
    })
  })
})
