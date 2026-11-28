import { mount } from '@vue/test-utils'
import { ref } from 'vue'
import { createI18n } from 'vue-i18n'
import { describe, expect, it, vi } from 'vitest'
import { item } from '@/test/fixtures/form'
import FormItemInput from './FormItemInput.vue'

vi.mock('@/modules/dynamic-list', () => ({
  useRecordOptions: () => ({
    options: ref([
      { value: 'r1', label: 'Ada' },
      { value: 'r2', label: 'Bob' },
    ]),
    loading: ref(false),
    error: ref(null),
  }),
}))

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: {
    en: {
      form: {
        select_option: 'Select',
        payment_date: 'Date',
        validation: { required: 'Required!' },
      },
    },
  },
})

const render = (props: Record<string, unknown>) =>
  mount(FormItemInput, {
    props: { label: 'Label', value: null, ...props } as never,
    global: { plugins: [i18n] },
  })

const last = (wrapper: ReturnType<typeof render>) => wrapper.emitted('change')?.at(-1)

describe('FormItemInput', () => {
  it('edits text, numbers and checkboxes', async () => {
    const text = render({
      item: item('t', 's', 'text', { meta: { required: true, maxlength: 4 } }),
    })
    expect(text.find('input').attributes('maxlength')).toBe('4')
    await text.find('input').setValue('Ada')
    expect(last(text)).toEqual(['Ada'])
    await text.find('input').setValue('')
    expect(last(text)).toEqual([null])

    const number = render({ item: item('n', 's', 'number', { meta: { min: 1 } }) })
    await number.find('input').setValue('7')
    expect(last(number)).toEqual([7])

    const check = render({ item: item('c', 's', 'checkbox'), value: false })
    await check.find('input').setValue(true)
    expect(last(check)).toEqual([true])
  })

  it('uses a textarea for notes and text items that ask for one', () => {
    expect(
      render({ item: item('n', 's', 'note') })
        .find('textarea')
        .exists(),
    ).toBe(true)
    expect(
      render({ item: item('t', 's', 'text', { meta: { textarea: true } }) })
        .find('textarea')
        .exists(),
    ).toBe(true)
  })

  it('sends the payment date as metadata', async () => {
    const wrapper = render({ item: item('p', 's', 'payment'), value: 10, date: '2024-01-01' })

    await wrapper.find('input[type="number"]').setValue('25')
    expect(last(wrapper)).toEqual([25, { date: '2024-01-01' }])

    await wrapper.find('input[type="date"]').setValue('2024-02-02')
    expect(last(wrapper)).toEqual([10, { date: '2024-02-02' }])
  })

  it('selects list options with their labels, ignoring incomplete options', async () => {
    const list = item('l', 's', 'list', {
      meta: {
        items: [
          { value: 'a', label: 'Alpha' },
          { value: '', label: 'Broken' },
        ],
      },
    })
    const wrapper = render({ item: list })

    expect(wrapper.findAll('option').map((o) => o.text())).toEqual(['Select', 'Alpha'])
    await wrapper.find('select').setValue('a')
    expect(last(wrapper)).toEqual(['a', { label: 'Alpha' }])
    await wrapper.find('select').setValue('')
    expect(last(wrapper)).toEqual([null, undefined])
  })

  it('renders radio and checkbox list displays as single-choice groups', async () => {
    const list = item('l', 's', 'list', {
      meta: {
        type: 'radio',
        items: [
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta' },
        ],
      },
    })
    const wrapper = render({ item: list, value: 'a' })
    const radios = wrapper.findAll('input[type="radio"]')

    expect((radios[0]!.element as HTMLInputElement).checked).toBe(true)
    await radios[1]!.setValue(true)
    expect(last(wrapper)).toEqual(['b', { label: 'Beta' }])
  })

  it('picks a record for dynamic list items and reports its title as the label', async () => {
    const wrapper = render({
      item: item('d', 's', 'dynamic_list', { meta: { dynamic_list_id: 'people' } }),
    })

    expect(wrapper.findAll('option').map((o) => o.text())).toEqual(['Select', 'Ada', 'Bob'])
    await wrapper.find('select').setValue('r2')
    expect(last(wrapper)).toEqual(['r2', { label: 'Bob' }])
  })

  it('shows the validation issue for the item', () => {
    const wrapper = render({
      item: item('t', 's', 'text'),
      issue: { stepId: 's', groupId: 'g', itemId: 't', code: 'required' },
    })

    expect(wrapper.find('[role="alert"]').text()).toBe('Required!')
  })
})
