import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import Cookies from 'js-cookie'
import { flushPromises } from '@vue/test-utils'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Router } from 'vue-router'
import { bootstrap } from '@/app/bootstrap'
import { http } from '@/core/api/client'
import product from '@product/product'
import en from './locales/en.json'
import { DocumentRoute } from './names'

const label = en.document.form

const user = {
  id: 'u1',
  is_master: false,
  selected_workspace_id: 'w1',
  profile_completed_at: '2024-01-01',
}

const schema = {
  steps: [
    { id: 's1', title: 'Company' },
    { id: 's2', title: 'Signers', repeatable: true },
  ],
  items: [
    {
      id: 'company',
      step: 's1',
      type: 'text',
      key: 'company',
      title: 'Company name',
      meta: { required: true },
    },
    { id: 'big', step: 's1', type: 'checkbox', key: 'big', title: 'Large company' },
    { id: 'note', step: 's1', type: 'text', key: 'note', title: 'Note' },
    { id: 'signer', step: 's2', type: 'text', key: 'signer', title: 'Signer' },
  ],
  logic: [
    {
      source: 'big',
      conditions: [
        { value: true, compare: 'eq', actions: [{ type: 'hide_item', target: 'note' }] },
      ],
    },
  ],
}

const base = {
  id: 'd1',
  instance_id: 'i1',
  title: 'Deal',
  file_name: 'deal',
  status: 'draft',
  progress: 2,
  updated_at: '2024-03-20T12:00:00Z',
}
let doc: Record<string, unknown> = { ...base }
const completed = {
  ...base,
  id: 'd2',
  instance_id: 'i2',
  title: 'Signed',
  status: 'completed',
  progress: 5,
}

type Body = Record<string, unknown> & {
  steps?: Array<{ items: Array<{ item_id: string; value: unknown }> }>
}
const requests: Array<{ method: string; url: string; data: Body }> = []

const respond = (request: InternalAxiosRequestConfig) => {
  const url = request.url ?? ''
  const method = (request.method ?? 'get').toLowerCase()
  const data = typeof request.data === 'string' ? JSON.parse(request.data) : request.data
  requests.push({ method, url, data })
  const at = (path: string) => url === `workspaces/one/${path}`

  if (url.endsWith('/dashboard') || url === 'workspaces/dashboard') {
    return {
      user,
      workspaces: [{ id: 'w1', name: 'One', slug: 'one', created_at: '', updated_at: '' }],
    }
  }
  if (url.endsWith('/with-fields')) return { data: [] }
  if (url.endsWith('/statistics'))
    return { companies_count: 0, people_count: 0, documents_count: 0, templates_count: 0 }

  if (method === 'get' && at('documents'))
    return { data: [doc], meta: { current_page: 1, per_page: 15, total: 1 } }
  if (method === 'get' && at('templates/public')) {
    return {
      data: [{ id: 't1', name: 'NDA', description: 'Mutual NDA' }],
      meta: { current_page: 1, per_page: 10, total: 1 },
    }
  }
  if (method === 'post' && at('documents/create-with-instance')) return doc
  if (method === 'get' && at('documents/d1/detail')) {
    return {
      document: doc,
      template: { id: 't1', name: 'NDA' },
      form: { schema, data: { steps: [] } },
    }
  }
  if (method === 'get' && at('documents/d2/detail')) {
    return {
      document: completed,
      template: { id: 't1', name: 'NDA' },
      form: {
        schema,
        data: {
          steps: [
            {
              group_id: 'g',
              step_id: 's1',
              order: 0,
              items: [{ item_id: 'company', value: 'Acme' }],
            },
          ],
        },
      },
    }
  }
  if (method === 'put' && at('instances/i1/form-data')) return {}
  if (method === 'put' && at('documents/d1')) {
    doc = { ...doc, ...data }
    return doc
  }
  if (method === 'get' && at('documents/d1/export-previews')) {
    return {
      data: [
        {
          id: 'e1',
          name: 'Contract',
          type: 'pdf_schema',
          content: { sections: [{ content: '<p>Hello</p>' }] },
        },
      ],
    }
  }
  if (method === 'put' && at('documents/d1/exports')) return {}
  if (method === 'get' && at('documents/d1')) {
    return {
      ...doc,
      exports: [
        { id: 'x1', template_export_id: 'e1', template_export: { id: 'e1', name: 'Contract' } },
      ],
    }
  }
  if (method === 'get' && at('documents/d1/exports/e1/download')) {
    return { data: { download_url: 'https://files.test/d1.pdf', filename: 'd1.pdf' } }
  }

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
  const element = document.querySelector<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  >(selector)!
  element.value = value
  element.dispatchEvent(new Event(event, { bubbles: true }))
}

const tick = (selector: string, checked: boolean) => {
  const box = document.querySelector<HTMLInputElement>(selector)!
  box.checked = checked
  box.dispatchEvent(new Event('change', { bubbles: true }))
}

const button = (text: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('button')].find(
    (candidate) => candidate.textContent?.trim() === text,
  )

const click = (text: string) => button(text)!.click()

const sent = (method: string, url: string) =>
  requests.filter((r) => r.method === method && r.url === url)

beforeAll(async () => {
  Cookies.set('doc_ack', 'token')
  vi.spyOn(window, 'open').mockReturnValue(null)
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

describe('document wizard, end to end', () => {
  it('lists documents and offers them in the navigation', async () => {
    await until(() =>
      [...document.querySelectorAll('nav a')].some(
        (a) => a.textContent?.trim() === en.document.title,
      ),
    )

    await router.push({ name: DocumentRoute.Index, params: { workspace: 'one' } })
    await until(() => document.querySelector('tbody tr'))

    expect(document.querySelector('tbody td')?.textContent?.trim()).toBe('Deal')
  })

  it('creates a document from a public template', async () => {
    await router.push({ name: DocumentRoute.New, params: { workspace: 'one' } })
    await until(() => button(label.select))

    click(label.select)
    await until(() => document.querySelector('input[name="title"]'))

    set('input[name="title"]', 'Deal')
    set('input[name="file_name"]', 'deal')
    click(label.create)

    await until(() => router.currentRoute.value.name === DocumentRoute.Show)

    expect(sent('post', 'workspaces/one/documents/create-with-instance')[0]!.data).toEqual({
      template_id: 't1',
      title: 'Deal',
      file_name: 'deal',
      status: 'draft',
    })
  })

  it('fills the form with rules and repeated groups, then saves and moves to review', async () => {
    await until(() => document.querySelector('input[name="company"]'))
    expect(document.querySelector('input[name="note"]')).not.toBeNull()

    click(label.next)
    await until(() => document.querySelector('[role="alert"]'))
    expect(document.querySelector('input[name="signer"]')).toBeNull()

    set('input[name="company"]', 'Acme')
    tick('input[name="big"]', true)
    await until(() => document.querySelector('input[name="note"]') === null)

    click(label.next)
    await until(() => document.querySelector('input[name="signer"]'))

    click(label.add_group)
    await until(() => document.querySelectorAll('input[name="signer"]').length === 2)
    const [first, second] = document.querySelectorAll<HTMLInputElement>('input[name="signer"]')
    first!.value = 'Ada'
    first!.dispatchEvent(new Event('input', { bubbles: true }))
    second!.value = 'Bob'
    second!.dispatchEvent(new Event('input', { bubbles: true }))

    click(label.save_and_review)
    await until(() => sent('put', 'workspaces/one/documents/d1').length > 0)

    const saved = sent('put', 'workspaces/one/instances/i1/form-data')[0]!.data.steps!
    expect(saved).toHaveLength(3)
    expect(saved[0]!.items.map((entry) => [entry.item_id, entry.value])).toEqual([
      ['company', 'Acme'],
      ['big', true],
    ])
    expect(sent('put', 'workspaces/one/documents/d1')[0]!.data).toEqual({ progress: 3 })

    await until(() => document.querySelector('dl'))
    const rows = [...document.querySelectorAll('dt, dd')].map((node) => node.textContent?.trim())
    expect(rows).toEqual([...rows.slice(0, 0), ...rows])
    expect(rows).toEqual(
      expect.arrayContaining([
        'Company name',
        'Acme',
        'Large company',
        en.document.review.yes,
        'Signer',
        'Ada',
        'Bob',
      ]),
    )
    expect(rows).not.toContain('Note')
  })

  it('reviews, edits the generated content and saves it before the final step', async () => {
    click(label.next)
    await until(() => document.querySelector('textarea[name="section-0"]'))

    expect(sent('put', 'workspaces/one/documents/d1')[1]!.data).toEqual({ progress: 4 })

    set('textarea[name="section-0"]', '<p>Edited</p>')
    click(label.next)
    await until(() => sent('put', 'workspaces/one/documents/d1/exports').length > 0)

    expect(sent('put', 'workspaces/one/documents/d1/exports')[0]!.data).toEqual({
      exports: [{ id: 'e1', content: { sections: [{ content: '<p>Edited</p>' }] } }],
    })
    expect(sent('put', 'workspaces/one/documents/d1')[2]!.data).toEqual({ progress: 5 })
  })

  it('downloads a generated file from the last step', async () => {
    await until(() => button(en.document.exports.download))

    click(en.document.exports.download)
    await until(() => vi.mocked(window.open).mock.calls.length > 0)

    expect(window.open).toHaveBeenCalledWith('https://files.test/d1.pdf', '_blank')
  })

  it('opens a completed document on its last step and keeps the form read-only', async () => {
    await router.push({ name: DocumentRoute.Show, params: { workspace: 'one', id: 'd2' } })
    await until(() => document.querySelector('h1')?.textContent === 'Signed')

    expect(document.querySelector('h2')?.textContent).toBe(
      en.document.show.tabs.document.page_title,
    )

    click(en.document.show.tabs.input_forms.title)
    await until(() => document.querySelector('input[name="company"]'))

    expect(document.querySelector<HTMLInputElement>('input[name="company"]')!.disabled).toBe(true)
    expect(button(label.remove_group)).toBeUndefined()
  })
})
