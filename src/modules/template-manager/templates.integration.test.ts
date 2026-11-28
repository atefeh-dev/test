import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import Cookies from 'js-cookie'
import { flushPromises } from '@vue/test-utils'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Router } from 'vue-router'
import { bootstrap } from '@/app/bootstrap'
import { http } from '@/core/api/client'
import product from '@product/product'
import { TemplateRoute } from './names'

const user = {
  id: 'u1',
  is_master: true,
  selected_workspace_id: 'w1',
  profile_completed_at: '2024-01-01',
}
const summary = {
  id: 't1',
  name: 'NDA',
  description: null,
  status: 'draft',
  author: { id: 'u1', full_name: 'Ada' },
  updated_at: '2024-03-20T12:00:00Z',
}
const detail = {
  ...summary,
  active_version_id: 'v1',
  has_public_template: false,
  form_schema: { steps: [{ id: 's1', title: 'Parties' }], items: [], logic: [] },
}

type Body = { schema?: { steps: unknown; items: Array<Record<string, unknown>> } } & Record<
  string,
  unknown
>

const requests: Array<{ method: string; url: string; data: Body }> = []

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
  if (url.endsWith('/with-fields')) return { data: [] }
  if (url.endsWith('/statistics'))
    return { companies_count: 0, people_count: 0, documents_count: 0, templates_count: 0 }
  if (method === 'get' && url === 'workspaces/one/templates') {
    return { data: [summary], meta: { current_page: 1, per_page: 15, total: 1 } }
  }
  if (method === 'get' && url === 'workspaces/one/templates/t1') return detail
  if (method === 'post' && url === 'workspaces/one/templates') return { id: 't2' }
  if (method === 'put' && url === 'workspaces/one/templates/t1/versions/v1/form-schema') {
    return { message: 'ok', schema: data.schema }
  }
  if (method === 'post' && url === 'workspaces/one/templates/t1/publish') return {}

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

const set = (selector: string, value: string, event = 'input') => {
  const element = document.querySelector<HTMLInputElement | HTMLSelectElement>(selector)!
  element.value = value
  element.dispatchEvent(new Event(event, { bubbles: true }))
}

const click = (label: string, scope: ParentNode = document) =>
  [...scope.querySelectorAll<HTMLButtonElement>('button')]
    .find((button) => button.textContent?.trim() === label)!
    .click()

beforeAll(async () => {
  vi.spyOn(window, 'confirm').mockReturnValue(true)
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

describe('template management, end to end', () => {
  it('offers templates to master users and lists them', async () => {
    await until(() =>
      [...document.querySelectorAll('nav a')].some((a) => a.textContent?.trim() === 'Templates'),
    )

    await router.push({ name: TemplateRoute.Index, params: { workspace: 'one' } })
    await until(() => document.querySelector('tbody tr'))

    const cells = [...document.querySelectorAll('tbody td')].map((td) => td.textContent?.trim())
    expect(cells[0]).toBe('NDA')
    expect(cells).toContain('Ada')
    expect(cells).toContain('2024/03/20')
  })

  it('creates a template and returns to the list', async () => {
    await router.push({ name: TemplateRoute.New, params: { workspace: 'one' } })
    await until(() => document.querySelector('input[name="name"]'))

    set('input[name="name"]', 'Lease')
    click('Create')

    await until(() => router.currentRoute.value.name === TemplateRoute.Index)

    expect(
      requests.find((r) => r.method === 'post' && r.url === 'workspaces/one/templates')?.data,
    ).toEqual({
      name: 'Lease',
      status: 'draft',
    })
  })

  it('edits the form schema, saves it to the active version and leaves without a prompt', async () => {
    await router.push({ name: TemplateRoute.Show, params: { workspace: 'one', id: 't1' } })
    await until(() => document.querySelector('h1')?.textContent === 'NDA')

    click('Form')
    await until(() =>
      [...document.querySelectorAll('button')].some((b) => b.textContent === 'Add item'),
    )

    click('Add item')
    await until(() => document.querySelector('fieldset input[name="title"]'))
    set('fieldset input[name="title"]', 'Party name')

    click('Save form')
    await until(() => requests.some((r) => r.method === 'put' && r.url.endsWith('/form-schema')))

    const saved = requests.find((r) => r.method === 'put' && r.url.endsWith('/form-schema'))!.data
      .schema!
    expect(saved.steps).toEqual([{ id: 's1', title: 'Parties' }])
    expect(saved.items).toHaveLength(1)
    expect(saved.items[0]).toMatchObject({ step: 's1', type: 'text', title: 'Party name' })

    await until(() => document.querySelector('[role="status"]'))
    vi.mocked(window.confirm).mockClear()
    await router.push({ name: TemplateRoute.Index, params: { workspace: 'one' } })
    expect(window.confirm).not.toHaveBeenCalled()
  })

  it('refuses to save an invalid schema', async () => {
    await router.push({ name: TemplateRoute.Show, params: { workspace: 'one', id: 't1' } })
    await until(() => document.querySelector('h1')?.textContent === 'NDA')
    click('Form')
    await until(() =>
      [...document.querySelectorAll('button')].some((b) => b.textContent === 'Add item'),
    )

    click('Add item')
    await until(() => document.querySelector('fieldset input[name="title"]'))
    set('fieldset input[name="title"]', '')
    await until(() => document.querySelector('li [role="alert"]'))

    const before = requests.filter(
      (r) => r.method === 'put' && r.url.endsWith('/form-schema'),
    ).length
    click('Save form')
    await until(() => [...document.querySelectorAll('[role="alert"]')].length >= 2)

    expect(
      requests.filter((r) => r.method === 'put' && r.url.endsWith('/form-schema')),
    ).toHaveLength(before)

    vi.mocked(window.confirm).mockReturnValueOnce(false)
    await router.push({ name: TemplateRoute.Index, params: { workspace: 'one' } })
    expect(router.currentRoute.value.name).toBe(TemplateRoute.Show)
  })

  it('publishes a template with a generated slug', async () => {
    vi.mocked(window.confirm).mockReturnValue(true)
    await router.push({ name: TemplateRoute.Index, params: { workspace: 'one' } })
    await router.push({ name: TemplateRoute.Show, params: { workspace: 'one', id: 't1' } })
    await until(() => document.querySelector('input[name="slug"]'))

    expect((document.querySelector('input[name="slug"]') as HTMLInputElement).value).toBe('nda')

    click('Publish')
    await until(() => requests.some((r) => r.method === 'post' && r.url.endsWith('/publish')))

    expect(requests.find((r) => r.url.endsWith('/publish'))?.data).toMatchObject({
      name: 'NDA',
      slug: 'nda',
      status: 'draft',
      show_in_front: false,
      is_main_page_form: false,
    })
  })
})
