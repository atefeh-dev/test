import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { describe, expect, it } from 'vitest'
import type { DynamicListWithFields, FieldSchema, FieldType } from '@/modules/dynamic-list'
import SchemaEditor from './SchemaEditor.vue'

const i18n = createI18n({ legacy: false, locale: 'en', messages: { en: {} }, missingWarn: false })

const lists = [{ id: 'l1', name: 'People' }] as DynamicListWithFields[]

const render = (type: FieldType, modelValue: FieldSchema | null = null) =>
  mount(SchemaEditor, { props: { type, modelValue, lists }, global: { plugins: [i18n] } })

const lastEmit = (wrapper: ReturnType<typeof render>) =>
  wrapper.emitted('update:modelValue')?.at(-1)?.[0]

describe('SchemaEditor', () => {
  it('toggles flags and keeps explicit false values', async () => {
    const wrapper = render('text')
    const [required] = wrapper.findAll('input[type="checkbox"]')

    await required!.setValue(true)
    expect(lastEmit(wrapper)).toEqual({ required: true })

    await wrapper.setProps({ modelValue: { required: true } })
    await required!.setValue(false)
    expect(lastEmit(wrapper)).toEqual({ required: false })
  })

  it('offers the numeric constraints that belong to the field type', () => {
    expect(render('text').findAll('input[type="number"]')).toHaveLength(2)
    expect(render('note').findAll('input[type="number"]')).toHaveLength(3)
    expect(render('number').findAll('input[type="number"]')).toHaveLength(2)
    expect(render('number').findAll('input[type="checkbox"]')).toHaveLength(5)
    expect(render('date').findAll('input[type="number"]')).toHaveLength(0)
  })

  it('parses numbers and drops cleared ones, collapsing an empty schema to null', async () => {
    const wrapper = render('text')
    const [minlength] = wrapper.findAll('input[type="number"]')

    await minlength!.setValue('3')
    expect(lastEmit(wrapper)).toEqual({ minlength: 3 })

    await wrapper.setProps({ modelValue: { minlength: 3 } })
    await minlength!.setValue('')
    expect(lastEmit(wrapper)).toBeNull()
  })

  it('lets a list field pick another dynamic list as its source', async () => {
    const wrapper = render('list')
    const selects = wrapper.findAll('select')

    await selects[2]!.setValue('l1')

    expect(lastEmit(wrapper)).toEqual({ dynamic_list_id: 'l1' })
  })

  it('edits manual items and clears the dynamic list when switching source', async () => {
    const wrapper = render('list', { dynamic_list_id: 'l1' })

    await wrapper.findAll('select')[1]!.setValue('manual')
    expect(lastEmit(wrapper)).toBeNull()

    await wrapper.setProps({ modelValue: null })
    await wrapper.find('div > button').trigger('click')
    expect(lastEmit(wrapper)).toEqual({ items: [{ value: '', label: '' }] })

    await wrapper.setProps({ modelValue: { items: [{ value: '', label: '' }] } })
    const [value, label] = wrapper.findAll('div > div input')
    await value!.setValue('a')
    expect(lastEmit(wrapper)).toEqual({ items: [{ value: 'a', label: '' }] })
    await label!.setValue('Alpha')
    expect(lastEmit(wrapper)).toEqual({ items: [{ value: '', label: 'Alpha' }] })

    await wrapper.find('div > div button').trigger('click')
    expect(lastEmit(wrapper)).toBeNull()
  })
})
