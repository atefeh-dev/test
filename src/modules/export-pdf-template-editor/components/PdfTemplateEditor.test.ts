import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { describe, expect, it } from 'vitest'
import { item, schema as formSchema, step } from '@/test/fixtures/form'
import type { PdfTemplateSchema } from '@/modules/template-export'
import PdfTemplateEditor from './PdfTemplateEditor.vue'

const i18n = createI18n({ legacy: false, locale: 'en', messages: { en: {} }, missingWarn: false })

const form = {
  ...formSchema([step('s')], [item('name-id', 's', 'text', { key: 'name', title: 'Name' })]),
  signatures: [{ type: 'field' as const, value: 'signer', label: 'Signer' }],
}

const setup = (schema: unknown = null) => {
  let latest: PdfTemplateSchema | null = null
  let file: File | null | undefined
  const wrapper = mount(PdfTemplateEditor, {
    props: {
      schema,
      formSchema: form,
      'onUpdate:schema': (next: PdfTemplateSchema) => (latest = next),
      'onUpdate:file': (next: File | null) => (file = next),
    },
    global: { plugins: [i18n] },
  })
  return { wrapper, latest: () => latest!, file: () => file }
}

const button = (wrapper: ReturnType<typeof setup>['wrapper'], key: string) =>
  wrapper.findAll('button').find((candidate) => candidate.text() === `export_pdf_template.${key}`)!

describe('PdfTemplateEditor', () => {
  it('places a field and shows its position as percentages while storing page fractions', async () => {
    const { wrapper, latest } = setup()

    await wrapper.find('select[name="field_choice"]').setValue('name-id')
    await button(wrapper, 'add_field').trigger('click')

    expect(latest().field_placements[0]).toMatchObject({
      field_id: 'name-id',
      x: 0.1,
      y: 0.1,
      width: 0.28,
      page: 1,
    })
    expect((wrapper.find('input[name="x"]').element as HTMLInputElement).value).toBe('10')

    await wrapper.find('input[name="x"]').setValue('50')
    await wrapper.find('input[name="width"]').setValue('60')
    await wrapper.find('select[name="text_align"]').setValue('center')

    expect(latest().field_placements[0]).toMatchObject({ x: 0.4, width: 0.6, text_align: 'center' })
  })

  it('places signatures and toggles a background colour', async () => {
    const { wrapper, latest } = setup()

    await wrapper.find('select[name="signature_choice"]').setValue('signer')
    await button(wrapper, 'add_signature').trigger('click')
    expect(latest().signature_placements[0]).toMatchObject({
      signature_value: 'signer',
      signature_label: 'Signer',
    })
    expect(wrapper.find('select[name="text_align"]').exists()).toBe(false)

    await wrapper.find('input[name="has_background"]').setValue(true)
    expect(latest().signature_placements[0]!.background_color).toBe('#ffffff')

    await wrapper.find('input[name="background_color"]').setValue('#ffeecc')
    expect(latest().signature_placements[0]!.background_color).toBe('#ffeecc')

    await wrapper.find('input[name="has_background"]').setValue(false)
    expect(latest().signature_placements[0]!.background_color).toBeNull()
  })

  it('removes placements', async () => {
    const { wrapper, latest } = setup()

    await wrapper.find('select[name="field_choice"]').setValue('name-id')
    await button(wrapper, 'add_field').trigger('click')
    await button(wrapper, 'remove').trigger('click')

    expect(latest().field_placements).toEqual([])
  })

  it('reports a chosen source file and keeps it in the saved description', async () => {
    const { wrapper, latest, file } = setup()
    const pdf = new File(['%PDF'], 'contract.pdf', { type: 'application/pdf' })
    const input = wrapper.find('input[type="file"]')
    Object.defineProperty(input.element, 'files', { value: [pdf] })

    await input.trigger('change')

    expect(file()).toBe(pdf)
    expect(latest().source_pdf).toMatchObject({ original_name: 'contract.pdf' })
    expect(wrapper.text()).toContain('contract.pdf')
  })

  it('shows an already uploaded file without a file picker and limits pages to what exists', async () => {
    const { wrapper, latest } = setup({
      version: 2,
      source_pdf: { path: 'p.pdf', original_name: 'saved.pdf', page_count: 2 },
      field_placements: [
        { id: 'p', field_id: 'name-id', page: 1, x: 0.1, y: 0.1, width: 0.2, font_size: 12 },
      ],
      signature_placements: [],
    })

    expect(wrapper.find('input[type="file"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('saved.pdf')

    await wrapper.find('input[name="page"]').setValue('9')
    expect(latest().field_placements[0]!.page).toBe(2)
    expect(latest().version).toBe(2)
  })

  it('moves old placements that used a field key to the field id without reporting a change', () => {
    const { wrapper } = setup({
      version: 1,
      field_placements: [
        { id: 'p', field_id: 'name-id', field_key: 'name', page: 1, x: 0.1, y: 0.1, font_size: 12 },
      ],
      signature_placements: [],
    })

    expect(wrapper.findAll('legend').map((legend) => legend.text())).toContain('Name')
    expect(wrapper.emitted('update:schema')).toBeUndefined()
  })
})
