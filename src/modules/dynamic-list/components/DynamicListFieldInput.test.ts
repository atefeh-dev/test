import { flushPromises, mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { recordApi } from '../api'
import type { DynamicListField, FieldSchema, FieldType } from '../types'
import DynamicListFieldInput from './DynamicListFieldInput.vue'

vi.mock('@/modules/workspace', () => ({ useWorkspaceStore: () => ({ selectedSlug: 'one' }) }))
vi.mock('../api', () => ({ recordApi: { index: vi.fn() } }))

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: {
    en: {
      dynamic_list: {
        field: { select_option: 'Select', add_value: 'Add', remove_value: 'Remove' },
      },
    },
  },
})

const field = (type: FieldType, schema: FieldSchema | null = null): DynamicListField => ({
  id: 'f',
  key: 'f',
  name: 'Field',
  type,
  order: 0,
  schema,
})

const render = (props: { field: DynamicListField; modelValue: unknown }) =>
  mount(DynamicListFieldInput, { props, global: { plugins: [i18n] } })

const lastEmit = (wrapper: ReturnType<typeof render>) =>
  wrapper.emitted('update:modelValue')?.at(-1)?.[0]

beforeEach(() => vi.clearAllMocks())

describe('DynamicListFieldInput', () => {
  it('edits text and turns an empty text into null', async () => {
    const wrapper = render({
      field: field('text', { required: true, maxlength: 5 }),
      modelValue: 'Ada',
    })
    const input = wrapper.find('input[type="text"]')

    expect(input.attributes('maxlength')).toBe('5')
    expect(input.attributes('required')).toBeDefined()

    await input.setValue('Bob')
    expect(lastEmit(wrapper)).toBe('Bob')
    await input.setValue('')
    expect(lastEmit(wrapper)).toBeNull()
  })

  it('edits numbers with constraints and checkboxes as booleans', async () => {
    const number = render({
      field: field('number', { min: 1, max: 9, is_integer: true }),
      modelValue: 3,
    })
    const input = number.find('input[type="number"]')

    expect(input.attributes('step')).toBe('1')
    await input.setValue('7')
    expect(lastEmit(number)).toBe(7)
    await input.setValue('')
    expect(lastEmit(number)).toBeNull()

    const checkbox = render({ field: field('checkbox'), modelValue: false })
    await checkbox.find('input[type="checkbox"]').setValue(true)
    expect(lastEmit(checkbox)).toBe(true)
  })

  it('adds and removes values of a multiple field without mutating the model', async () => {
    const model = ['a', 'b']
    const wrapper = render({ field: field('text', { multiple: true }), modelValue: model })

    expect(wrapper.findAll('input[type="text"]')).toHaveLength(2)

    await wrapper.findAll('button')[2]!.trigger('click')
    expect(lastEmit(wrapper)).toEqual(['a', 'b', null])

    await wrapper.findAll('button')[0]!.trigger('click')
    expect(lastEmit(wrapper)).toEqual(['b'])
    expect(model).toEqual(['a', 'b'])
  })

  it('keeps the original type of manual list items', async () => {
    const wrapper = render({
      field: field('list', {
        items: [
          { value: 1, label: 'One' },
          { value: 'b', label: 'Bee' },
        ],
      }),
      modelValue: null,
    })

    await wrapper.find('select').setValue('1')
    expect(lastEmit(wrapper)).toBe(1)
    await wrapper.find('select').setValue('')
    expect(lastEmit(wrapper)).toBeNull()
  })

  it('collects several choices for a checkbox list', async () => {
    const wrapper = render({
      field: field('list', {
        type: 'checkbox',
        items: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ],
      }),
      modelValue: ['a'],
    })
    const boxes = wrapper.findAll('input[type="checkbox"]')

    expect((boxes[0]!.element as HTMLInputElement).checked).toBe(true)
    await boxes[1]!.setValue(true)
    expect(lastEmit(wrapper)).toEqual(['a', 'b'])
    await wrapper.setProps({ modelValue: ['a', 'b'] })
    await boxes[0]!.setValue(false)
    expect(lastEmit(wrapper)).toEqual(['b'])
  })

  it('offers the records of another list as options', async () => {
    vi.mocked(recordApi.index).mockResolvedValue({
      data: [
        { id: 'r1', title: 'Ada' },
        { id: 'r2', title: null },
      ],
    } as never)
    const wrapper = render({
      field: field('list', { dynamic_list_id: 'people' }),
      modelValue: 'r1',
    })
    await flushPromises()

    expect(recordApi.index).toHaveBeenCalledWith('one', 'people', { per_page: 100 })
    expect(wrapper.findAll('option').map((option) => option.text())).toEqual([
      'Select',
      'Ada',
      'r2',
    ])

    await wrapper.find('select').setValue('r2')
    expect(lastEmit(wrapper)).toBe('r2')
  })
})
