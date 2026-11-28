import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import en from '../locales/en.json'
import { useSchemaEditor } from '../composables/useSchemaEditor'
import FormSchemaEditor from './FormSchemaEditor.vue'

const people = {
  id: 'people',
  name: 'People',
  fields: [
    { id: 'f1', key: 'name', name: 'Name' },
    { id: 'f2', key: 'email', name: 'Email' },
  ],
}

vi.mock('@/modules/dynamic-list', () => ({
  useDynamicListStore: () => ({
    activeLists: [people],
    byId: (id: string) => (id === 'people' ? people : null),
    ensure: () => Promise.resolve(),
  }),
}))

const i18n = createI18n({ legacy: false, locale: 'en', messages: { en }, missingWarn: false })

const setup = (initial: unknown = null) => {
  const editor = useSchemaEditor(initial)
  const wrapper = mount(FormSchemaEditor, { props: { editor }, global: { plugins: [i18n] } })
  return { editor, wrapper }
}

const button = (wrapper: ReturnType<typeof setup>['wrapper'], label: string) =>
  wrapper.findAll('button').find((candidate) => candidate.text() === label)!

beforeEach(() => vi.spyOn(window, 'confirm').mockReturnValue(true))

describe('FormSchemaEditor', () => {
  it('adds steps and items and edits their settings', async () => {
    const { editor, wrapper } = setup()

    await button(wrapper, 'New step').trigger('click')
    expect(editor.schema.value.steps).toHaveLength(2)

    await wrapper.find('input[name="step_title"]').setValue('People')
    await wrapper.find('select').setValue('text')
    await button(wrapper, 'Add item').trigger('click')

    expect(editor.schema.value.steps[1]!.title).toBe('People')
    expect(editor.itemsOfSelected.value).toHaveLength(1)

    await wrapper.find('input[name="title"]').setValue('First name')
    await wrapper.find('input[name="maxlength"]').setValue('20')
    const required = wrapper
      .findAll('input[type="checkbox"]')
      .find((box) => box.element.parentElement?.textContent?.includes('Required'))!
    await required.setValue(true)

    expect(editor.itemsOfSelected.value[0]).toMatchObject({
      title: 'First name',
      meta: { maxlength: 20, required: true },
    })
  })

  it('shows validation problems next to the item and clears empty meta', async () => {
    const { editor, wrapper } = setup()

    await button(wrapper, 'Add item').trigger('click')
    await wrapper.find('input[name="title"]').setValue('')

    expect(wrapper.find('[role="alert"]').text()).toBe('Every item needs a label')

    await wrapper.find('input[name="title"]').setValue('Name')
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(editor.itemsOfSelected.value[0]!.meta).toBeUndefined()
  })

  it('manages list options and dynamic list fields', async () => {
    const { editor, wrapper } = setup()

    await wrapper.findAll('select').at(-1)!.setValue('list')
    await button(wrapper, 'Add item').trigger('click')
    await button(wrapper, 'Add Item').trigger('click')
    const [value, label] = wrapper.findAll('fieldset fieldset input')
    await value!.setValue('a')
    await label!.setValue('Alpha')

    expect(editor.itemsOfSelected.value[0]!.meta).toEqual({
      items: [{ value: 'a', label: 'Alpha' }],
    })

    await wrapper.findAll('select').at(-1)!.setValue('dynamic_list')
    await button(wrapper, 'Add item').trigger('click')
    const list = wrapper.findAll('select').find((select) => select.text().includes('People'))!
    await list.setValue('people')
    await wrapper.findAll('fieldset fieldset input[type="checkbox"]')[1]!.setValue(true)

    expect(editor.itemsOfSelected.value[1]!.meta).toEqual({
      dynamic_list_id: 'people',
      fields: [{ id: 'f2', label: 'Email', key: 'email' }],
    })
  })

  it('edits conditional logic with typed values and targets', async () => {
    const { editor, wrapper } = setup({
      steps: [
        { id: 's1', title: 'One' },
        { id: 's2', title: 'Two' },
      ],
      items: [
        { id: 'a', step: 's1', type: 'checkbox', key: 'a', title: 'Agree' },
        { id: 'b', step: 's1', type: 'text', key: 'b', title: 'Why' },
      ],
    })

    await wrapper
      .findAll('button')
      .find((candidate) => candidate.text() === 'Logic')!
      .trigger('click')
    await button(wrapper, 'Add Condition').trigger('click')

    expect(editor.conditionsOf('a')).toEqual([{ value: true, compare: 'eq', actions: [] }])

    await button(wrapper, 'Add Action').trigger('click')
    expect(editor.conditionsOf('a')[0]!.actions).toEqual([{ type: 'hide_item', target: 'b' }])

    const condition = wrapper.find('fieldset fieldset')
    const selects = condition.findAll('select')
    await selects[1]!.setValue('false')
    await selects[2]!.setValue('show_step')
    await condition.findAll('select')[3]!.setValue('s2')

    expect(editor.conditionsOf('a')).toEqual([
      { value: false, compare: 'eq', actions: [{ type: 'show_step', target: 's2' }] },
    ])
  })

  it('deletes a step after confirmation and keeps the last one', async () => {
    const { editor, wrapper } = setup({
      steps: [
        { id: 's1', title: 'One' },
        { id: 's2', title: 'Two' },
      ],
      items: [],
    })

    const deletes = wrapper
      .findAll('li button')
      .filter((candidate) => candidate.text() === 'Delete')
    await deletes[1]!.trigger('click')
    expect(editor.schema.value.steps.map((step) => step.id)).toEqual(['s1'])
    expect(
      wrapper
        .findAll('li button')
        .find((candidate) => candidate.text() === 'Delete')!
        .attributes('disabled'),
    ).toBeDefined()
  })

  it('manages signatures', async () => {
    const { editor, wrapper } = setup()

    await button(wrapper, 'Add signature').trigger('click')
    const section = wrapper.findAll('section').at(-1)!
    await section.findAll('input')[0]!.setValue('person_1')
    await section.findAll('input')[1]!.setValue('Signer')

    expect(editor.schema.value.signatures).toEqual([
      { type: 'field', value: 'person_1', label: 'Signer' },
    ])
  })
})
