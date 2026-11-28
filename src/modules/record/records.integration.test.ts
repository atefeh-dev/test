import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import Cookies from 'js-cookie'
import { flushPromises } from '@vue/test-utils'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Router } from 'vue-router'
import { bootstrap } from '@/app/bootstrap'
import { http } from '@/core/api/client'
import product from '@product/product'
import { RecordRoute } from './names'

const user = {
  id: 'u1',
  full_name: 'Ada',
  is_master: false,
  selected_workspace_id: 'w1',
  profile_completed_at: '2024-01-01',
}

const list = {
  id: 'l1',
  slug: 'people',
  name: 'People',
  is_active: true,
  is_public: false,
  created_at: '',
  updated_at: '',
  fields: [
    {
      id: 'f1',
      key: 'first_name',
      name: 'First name',
      type: 'text',
      order: 1,
      schema: { is_label: true, is_column: true, required: true },
    },
    {
      id: 'f2',
      key: 'last_name',
      name: 'Last name',
      type: 'text',
      order: 2,
      schema: { is_label: true },
    },
    {
      id: 'f3',
      key: 'age',
      name: 'Age',
      type: 'number',
      order: 3,
      schema: { is_column: true, is_integer: true },
    },
    { id: 'f4', key: 'tags', name: 'Tags', type: 'text', order: 4, schema: { multiple: true } },
  ],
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
  if (url.endsWith('/with-fields')) return { data: [list] }
  if (url.endsWith('/statistics')) {
    return { companies_count: 0, people_count: 1, documents_count: 0, templates_count: 0 }
  }
  if (method === 'get' && url.endsWith('/records')) {
    return {
      data: [
        {
          id: 'r1',
          title: 'Ada Lovelace',
          created_at: '2024-03-20T12:00:00Z',
          fields: { first_name: 'Ada', last_name: 'Lovelace', age: 36, tags: ['math'] },
        },
      ],
      meta: { current_page: 1, per_page: 15, total: 1 },
    }
  }
  if (method === 'post' && url.endsWith('/records')) return { id: 'r2' }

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

const type = (name: string, value: string) => {
  const input = document.querySelector<HTMLInputElement>(`input[name="${name}"]`)!
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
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

describe('records, end to end', () => {
  it('lands in the workspace and offers each active list in the navigation', async () => {
    await until(() => router.currentRoute.value.params.workspace === 'one')

    await until(() =>
      [...document.querySelectorAll('nav a')].some((a) => a.textContent?.trim() === 'People'),
    )
  })

  it('shows records of a list with its column fields', async () => {
    await router.push({ name: RecordRoute.Index, params: { workspace: 'one', list: 'people' } })

    await until(() => document.querySelector('tbody tr'))

    const headers = [...document.querySelectorAll('th')].map((th) => th.textContent?.trim())
    const cells = [...document.querySelectorAll('tbody td')].map((td) => td.textContent?.trim())

    expect(document.querySelector('h1')?.textContent).toBe('People')
    expect(headers).toEqual(['Name', 'Age', 'Created At', 'Actions'])
    expect(cells.slice(0, 3)).toEqual(['Ada Lovelace', '36', '2024/03/20'])
    expect(requests.find((r) => r.url === 'workspaces/one/records')).toBeDefined()
  })

  it('creates a record with a generated title and returns to the list', async () => {
    await router.push({ name: RecordRoute.New, params: { workspace: 'one', list: 'people' } })
    await until(() => document.querySelector('input[name="first_name"]'))

    type('first_name', 'Grace')
    type('last_name', 'Hopper')
    type('age', '85')
    document.querySelector<HTMLButtonElement>('button[type="submit"]')!.click()

    await until(() => router.currentRoute.value.name === RecordRoute.Index)

    const post = requests.find((r) => r.method === 'post' && r.url === 'workspaces/one/records')

    expect(post?.data).toEqual({
      title: 'Grace Hopper',
      fields: { first_name: 'Grace', last_name: 'Hopper', age: 85, tags: [] },
      dynamic_list_id: 'l1',
    })
  })

  it('reports an unknown list instead of rendering a broken page', async () => {
    await router.push({ name: RecordRoute.Index, params: { workspace: 'one', list: 'nope' } })

    await until(() => document.querySelector('[role="alert"]'))

    expect(document.querySelector('[role="alert"]')?.textContent).toBe('Dynamic list not found')
  })
})
