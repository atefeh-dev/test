import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { describe, expect, it } from 'vitest'
import type { MentionOption } from '@/modules/template-export'
import ExportContentEditor from './ExportContentEditor.vue'

const i18n = createI18n({ legacy: false, locale: 'en', messages: { en: {} }, missingWarn: false })

const mentions: MentionOption[] = [
  { value: 'party', label: 'Party', level: 0, disabled: true },
  { value: 'party_email', label: 'Email', level: 1, disabled: false, parentTitle: 'Party' },
  { value: 'name', label: 'Name', level: 0, disabled: false },
]

const mountEditor = (modelValue: string) =>
  mount(ExportContentEditor, {
    props: { modelValue, mentions, label: 'Content' },
    global: { plugins: [i18n] },
    attachTo: document.body,
  })

describe('ExportContentEditor', () => {
  it('offers only the variables that can be inserted', () => {
    const labels = mountEditor('')
      .findAll('option')
      .map((option) => option.text())

    expect(labels).toEqual(['export_pdf.select_variable', 'Party/Email', 'Name'])
  })

  it('inserts a variable at the caret, replacing the selection', async () => {
    const wrapper = mountEditor('Dear , welcome')
    const area = wrapper.find('textarea').element as HTMLTextAreaElement
    area.focus()
    area.setSelectionRange(5, 5)

    await wrapper.find('select').setValue('name')

    expect(wrapper.emitted('update:modelValue')![0]![0]).toBe(
      'Dear <span class="mention" data-type="mention" data-id="name" data-label="Name" data-mention-suggestion-char="@">@Name</span>, welcome',
    )
    expect((wrapper.find('select').element as HTMLSelectElement).value).toBe('')
  })

  it('passes typing through and hides the picker without variables', async () => {
    const wrapper = mount(ExportContentEditor, {
      props: { modelValue: '', mentions: [], label: 'Content' },
      global: { plugins: [i18n] },
    })

    await wrapper.find('textarea').setValue('<p>Hi</p>')

    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['<p>Hi</p>'])
    expect(wrapper.find('select').exists()).toBe(false)
  })
})
