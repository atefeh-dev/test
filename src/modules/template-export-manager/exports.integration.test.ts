import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import Cookies from 'js-cookie'
import { flushPromises } from '@vue/test-utils'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Router } from 'vue-router'
import { bootstrap } from '@/app/bootstrap'
import { http } from '@/core/api/client'
import product from '@product/product'
import pdf from '@/modules/export-pdf-editor/locales/en.json'
import placement from '@/modules/export-pdf-template-editor/locales/en.json'
import { TemplateRoute } from '@/modules/template-manager'
import en from './locales/en.json'
import { TemplateExportRoute } from './names'

const label = en.template_export
const editor = pdf.export_pdf

const user = {
  id: 'u1',
  is_master: true,
  selected_workspace_id: 'w1',
  profile_completed_at: '2024-01-01',
}
const formSchema = {
  steps: [{ id: 'main', title: 'Main' }],
  items: [{ id: 'name-id', step: 'main', type: 'text', key: 'name', title: 'Company name' }],
  logic: [],
}
const contract = { id: 'e1', name: 'Contract', filename: 'contract', type: 'pdf', is_active: true }
const overlay = {
  id: 'e3',
  name: 'Form 12',
  filename: 'form-12',
  type: 'pdf_template',
  is_active: true,
}
let overlayUploaded = false

type Body = Record<string, unknown> & {
  schema?: { sections: Array<{ title: string; items: Array<Record<string, unknown>> }> }
}
const requests: Array<{ method: string; url: string; data: Body }> = []

const respond = (request: InternalAxiosRequestConfig) => {
  const url = request.url ?? ''
  const method = (request.method ?? 'get').toLowerCase()
  const data =
    request.data instanceof FormData
      ? Object.fromEntries(request.data.entries())
      : typeof request.data === 'string'
        ? JSON.parse(request.data)
        : request.data
  requests.push({ method, url, data })
  const exports = 'workspaces/one/templates/t1/versions/v1/exports'

  if (url.endsWith('/dashboard') || url === 'workspaces/dashboard') {
    return {
      user,
      workspaces: [{ id: 'w1', name: 'One', slug: 'one', created_at: '', updated_at: '' }],
    }
  }
  if (url.endsWith('/with-fields')) return { data: [] }
  if (url.endsWith('/statistics'))
    return { companies_count: 0, people_count: 0, documents_count: 0, templates_count: 0 }
  if (method === 'get' && url === 'workspaces/one/templates/t1') {
    return {
      id: 't1',
      name: 'NDA',
      status: 'draft',
      active_version_id: 'v1',
      form_schema: formSchema,
    }
  }
  if (method === 'get' && url === exports) return { data: [contract] }
  if (method === 'post' && url === exports) return { id: 'e2' }
  if (method === 'get' && url === `${exports}/e1/schema`)
    return { export: contract, schema: { sections: [] }, formSchema }
  if (method === 'put' && url === `${exports}/e1/schema`) return contract
  if (method === 'get' && url === `${exports}/e3/schema`) {
    return {
      export: overlay,
      schema: overlayUploaded
        ? {
            version: 1,
            source_pdf: { path: 'p.pdf', original_name: 'form.pdf', page_count: 2 },
            field_placements: [],
            signature_placements: [],
          }
        : { version: 1, field_placements: [], signature_placements: [] },
      formSchema,
    }
  }
  if (method === 'post' && url === `${exports}/e3/schema`) {
    overlayUploaded = true
    return overlay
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

const button = (text: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('button')].find(
    (candidate) => candidate.textContent?.trim() === text,
  )

const click = (text: string) => button(text)!.click()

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

describe('template exports, end to end', () => {
  it('adds an Exports tab to the template page and lists the exports of the active version', async () => {
    await router.push({ name: TemplateRoute.Show, params: { workspace: 'one', id: 't1' } })
    await until(() => document.querySelector('h1')?.textContent === 'NDA')

    click(label.title)
    await until(() => document.querySelector('tbody tr'))

    expect(document.querySelector('tbody td')?.textContent?.trim()).toBe('Contract')
  })

  it('creates an export for that version', async () => {
    click(label.new)
    await until(() => document.querySelector('input[name="filename"]'))

    set('input[name="name"]', 'Annex')
    set('input[name="filename"]', 'annex')
    click(label.form.save)

    await until(() => requests.some((r) => r.method === 'post' && r.url.endsWith('/exports')))

    expect(requests.find((r) => r.method === 'post' && r.url.endsWith('/exports'))!.data).toEqual({
      name: 'Annex',
      filename: 'annex',
      type: 'pdf',
      is_active: true,
    })
  })

  it('opens the editor that is registered for the export type and saves the schema', async () => {
    await router.push({
      name: TemplateExportRoute.Edit,
      params: { workspace: 'one', id: 't1', exportId: 'e1' },
    })
    await until(() => button(editor.new_section_button))

    expect(document.querySelector('h1')?.textContent).toBe('Contract')

    click(editor.new_section_button)
    await until(() => document.querySelector('input[name="section_title"]'))
    set('input[name="section_title"]', 'Terms')
    click(editor.add_item)
    await until(() => document.querySelector('textarea[name="item_content"]'))
    set('textarea[name="item_content"]', '<p>Hello</p>')

    await until(() => !(button(label.save) as HTMLButtonElement).disabled)
    click(label.save)
    await until(() => requests.some((r) => r.method === 'put' && r.url.endsWith('/e1/schema')))

    const saved = requests.find((r) => r.method === 'put' && r.url.endsWith('/e1/schema'))!.data
      .schema!
    expect(saved.sections).toHaveLength(1)
    expect(saved.sections[0]).toMatchObject({ title: 'Terms', signature_type: 'none' })
    expect(saved.sections[0]!.items[0]).toMatchObject({
      type: 'text',
      content_html: '<p>Hello</p>',
      order: '10',
    })

    await until(() => document.querySelector('[role="status"]'))
  })

  it('asks before leaving with unsaved changes', async () => {
    set('input[name="section_title"]', 'Changed')
    await until(() => !(button(label.save) as HTMLButtonElement).disabled)

    vi.mocked(window.confirm).mockReturnValueOnce(false)
    await router.push({ name: TemplateRoute.Index, params: { workspace: 'one' } })

    expect(router.currentRoute.value.name).toBe(TemplateExportRoute.Edit)
  })

  it('uploads the source file with the placements for a PDF template export', async () => {
    vi.mocked(window.confirm).mockReturnValue(true)
    await router.push({ name: TemplateRoute.Index, params: { workspace: 'one' } })
    await router.push({
      name: TemplateExportRoute.Edit,
      params: { workspace: 'one', id: 't1', exportId: 'e3' },
    })
    await until(() => document.querySelector('select[name="field_choice"]'))

    const file = new File(['%PDF-1.4'], 'form.pdf', { type: 'application/pdf' })
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!
    Object.defineProperty(input, 'files', { value: [file] })
    input.dispatchEvent(new Event('change', { bubbles: true }))

    set('select[name="field_choice"]', 'name-id', 'change')
    await until(() => !button(placement.export_pdf_template.add_field)!.disabled)
    click(placement.export_pdf_template.add_field)
    await until(() => document.querySelector('input[name="x"]'))
    set('input[name="x"]', '25')

    await until(() => !(button(label.save) as HTMLButtonElement).disabled)
    click(label.save)
    await until(() => requests.some((r) => r.method === 'post' && r.url.endsWith('/e3/schema')))

    const sent = requests.find((r) => r.method === 'post' && r.url.endsWith('/e3/schema'))!
      .data as Record<string, unknown>
    const schema = JSON.parse(String(sent.schema))

    expect(sent._method).toBe('PUT')
    expect(sent.source_pdf_file).toBeInstanceOf(File)
    expect(schema.source_pdf).toMatchObject({ original_name: 'form.pdf' })
    expect(schema.field_placements[0]).toMatchObject({ field_id: 'name-id', x: 0.25 })

    await until(
      () =>
        document.querySelector('[role="status"]') && !document.querySelector('input[type="file"]'),
    )
    expect(document.body.textContent).toContain('form.pdf')
  })
})
