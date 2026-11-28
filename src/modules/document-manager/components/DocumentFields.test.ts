import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { describe, expect, it } from 'vitest'
import DocumentFields from './DocumentFields.vue'

const i18n = createI18n({ legacy: false, locale: 'en', messages: { en: {} }, missingWarn: false })

describe('DocumentFields', () => {
  it('reports each change as a patch, so edits made in the same tick do not overwrite each other', async () => {
    const wrapper = mount(DocumentFields, {
      props: { modelValue: { title: '', file_name: '', description: '', status: 'draft' } },
      global: { plugins: [i18n] },
    })

    await wrapper.find('input[name="title"]').setValue('Deal')
    await wrapper.find('input[name="file_name"]').setValue('deal')

    expect(wrapper.emitted('change')).toEqual([[{ title: 'Deal' }], [{ file_name: 'deal' }]])
  })
})
