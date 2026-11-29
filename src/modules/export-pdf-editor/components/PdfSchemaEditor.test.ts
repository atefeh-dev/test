import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { item, schema as formSchema, step } from '@/test/fixtures/form'
import type { PdfSchema } from '@/modules/template-export'
import PdfSchemaEditor from './PdfSchemaEditor.vue'

const i18n = createI18n({ legacy: false, locale: 'en', messages: { en: {} }, missingWarn: false })

const form = {
  ...formSchema(
    [step('main'), step('people', { repeatable: true })],
    [
      item('age-id', 'main', 'number', { key: 'age', title: 'Age' }),
      item('agree-id', 'main', 'checkbox', { key: 'agree', title: 'Agree' }),
      item('first', 'people', 'text', { title: 'First' }),
    ],
  ),
  signatures: [{ type: 'field' as const, value: 'signer', label: 'Signer' }],
}

const setup = (schema: unknown = null) => {
  let latest: PdfSchema | null = null
  const wrapper = mount(PdfSchemaEditor, {
    props: { schema, formSchema: form, 'onUpdate:schema': (next: PdfSchema) => (latest = next) },
    global: { plugins: [i18n] },
  })
  return { wrapper, latest: () => latest! }
}

const button = (wrapper: ReturnType<typeof setup>['wrapper'], key: string) =>
  wrapper.findAll('button').find((candidate) => candidate.text() === `export_pdf.${key}`)!

beforeEach(() => vi.spyOn(window, 'confirm').mockReturnValue(true))

describe('PdfSchemaEditor', () => {
  it('builds sections and numbered items and reports every change', async () => {
    const { wrapper, latest } = setup()

    await button(wrapper, 'new_section_button').trigger('click')
    await wrapper.find('input[name="section_title"]').setValue('Terms')
    await wrapper.find('select[name="signature_type"]').setValue('last_page')
    await wrapper.findAll('fieldset fieldset input[type="checkbox"]')[0]!.setValue(true)

    expect(latest().sections[0]).toMatchObject({
      title: 'Terms',
      signature_type: 'last_page',
      signature_items: [{ type: 'field', value: 'signer', label: 'Signer' }],
    })

    const type = wrapper.findAll('select').at(-1)!
    await type.setValue('clause')
    await button(wrapper, 'add_item').trigger('click')
    await type.setValue('remark')
    await button(wrapper, 'add_item').trigger('click')

    expect(latest().sections[0]!.items.map((entry) => [entry.type, entry.order])).toEqual([
      ['clause', '10'],
      ['remark', '20'],
    ])
    expect(wrapper.findAll('article h3 span').map((span) => span.text())).toEqual(['1', '1-1'])
  })

  it('writes content with variables of the related step', async () => {
    const { wrapper, latest } = setup()

    await button(wrapper, 'new_section_button').trigger('click')
    await button(wrapper, 'add_item').trigger('click')

    const options = () =>
      wrapper
        .find('article')
        .findAll('option')
        .map((option) => option.text())
    expect(options()).toContain('Age')
    expect(options()).not.toContain('First')

    await wrapper.find('article select').setValue('people')
    expect(latest().sections[0]!.items[0]!.related_step).toBe('people')
    expect(options()).toContain('First')

    await wrapper.find('textarea[name="item_content"]').setValue('<p>Hello</p>')
    expect(latest().sections[0]!.items[0]!.content_html).toBe('<p>Hello</p>')
  })

  it('edits item logic against form fields and removes it', async () => {
    const { wrapper, latest } = setup()

    await button(wrapper, 'new_section_button').trigger('click')
    await button(wrapper, 'add_item').trigger('click')
    await button(wrapper, 'logic.add_logic').trigger('click')

    const [action, target] = wrapper.find('fieldset article, article').findAll('fieldset select')
    await target!.setValue('agree-id')
    await action!.setValue('hide')

    expect(latest().sections[0]!.items[0]!.logics).toMatchObject([
      { action: 'hide', target: 'agree-id', target_type: 'checkbox', value: '' },
    ])

    const value = wrapper.find('article').findAll('fieldset select')[2]!
    await value.setValue('1')
    expect(latest().sections[0]!.items[0]!.logics![0]!.value).toBe('1')

    await button(wrapper, 'logic.remove').trigger('click')
    expect(latest().sections[0]!.items[0]).not.toHaveProperty('logics')
  })

  it('starts from the saved schema, moving old key-based rules to field ids without reporting a change', () => {
    const saved = {
      sections: [
        {
          id: 's',
          title: 'Saved',
          show_header: true,
          show_footer: true,
          show_pagination: true,
          signature_type: 'none',
          items: [
            {
              id: 'i',
              type: 'text',
              content_html: '',
              logics: [{ id: 'l', action: 'show', target: 'age', value: '18' }],
            },
          ],
        },
      ],
    }
    const { wrapper } = setup(saved)

    expect(wrapper.find('input[name="section_title"]').element).toHaveProperty('value', 'Saved')
    expect(
      (wrapper.find('article').findAll('fieldset select')[1]!.element as HTMLSelectElement).value,
    ).toBe('age-id')
    expect(wrapper.emitted('update:schema')).toBeUndefined()
  })

  it('deletes a section after confirmation and selects its neighbour', async () => {
    const { wrapper, latest } = setup()

    await button(wrapper, 'new_section_button').trigger('click')
    await button(wrapper, 'new_section_button').trigger('click')
    await wrapper
      .findAll('ol li button')
      .find((candidate) => candidate.text() === 'export_pdf.delete')!
      .trigger('click')

    expect(latest().sections).toHaveLength(1)
    expect(wrapper.find('input[name="section_title"]').exists()).toBe(true)
  })
})
