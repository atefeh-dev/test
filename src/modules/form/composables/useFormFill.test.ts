import { describe, expect, it } from 'vitest'
import { answers, item, rule, schema, step } from '@/test/fixtures/form'
import { isItemVisible } from '../logic'
import { useFormFill } from './useFormFill'

const form = schema(
  [
    step('company'),
    step('people', { repeatable: true }),
    step('extra', { hide: true }),
    step('summary'),
  ],
  [
    item('name', 'company', 'text', { meta: { required: true } }),
    item('big', 'company', 'checkbox'),
    item('detail', 'company'),
    item('person', 'people', 'text', { title: 'Person of {name}', key: 'person' }),
    item('co', 'company', 'text', { key: 'name', id: 'name2' } as never),
    item('note', 'summary'),
  ],
  [
    rule('big', true, [
      { type: 'hide_item', target: 'detail' },
      { type: 'show_step', target: 'extra' },
    ]),
  ],
)

const groupId = (fill: ReturnType<typeof useFormFill>, stepId: string) =>
  fill.groupsFor(stepId)[0]!.group_id

describe('useFormFill', () => {
  it('starts on the first visible step with a group ready', () => {
    const fill = useFormFill(form)

    expect(fill.currentStep.value?.id).toBe('company')
    expect(fill.visibleSteps.value.map((s) => s.id)).toEqual(['company', 'people', 'summary'])
    expect(fill.groupsFor('company')).toHaveLength(1)
    expect(fill.reached.value).toEqual(['company'])
  })

  it('recomputes visibility as answers change', () => {
    const fill = useFormFill(form)
    const group = groupId(fill, 'company')

    expect(fill.itemsFor('company', group).map((i) => i.id)).toContain('detail')

    fill.setValue(group, 'big', true)

    expect(fill.itemsFor('company', group).map((i) => i.id)).not.toContain('detail')
    expect(fill.visibleSteps.value.map((s) => s.id)).toContain('extra')
    expect(isItemVisible(fill.visibility.value, group, 'detail')).toBe(false)
  })

  it('refuses to continue past invalid input, then moves on once it is fixed', () => {
    const fill = useFormFill(form)
    const group = groupId(fill, 'company')

    const blocked = fill.continueStep()
    expect(blocked.ok).toBe(false)
    expect(fill.issueFor(group, 'name')?.code).toBe('required')
    expect(fill.currentStep.value?.id).toBe('company')

    fill.setValue(group, 'name', 'Acme')
    expect(fill.issueFor(group, 'name')).toBeUndefined()

    expect(fill.continueStep()).toEqual({ ok: true, finished: false })
    expect(fill.currentStep.value?.id).toBe('people')
    expect(fill.completed.value).toEqual(['company'])
    expect(fill.reached.value).toEqual(['company', 'people'])
  })

  it('reports completion on the last step and validates the whole form', () => {
    const fill = useFormFill(form)

    fill.setValue(groupId(fill, 'company'), 'name', 'Acme')
    fill.continueStep()
    fill.continueStep()

    expect(fill.currentStep.value?.id).toBe('summary')
    expect(fill.continueStep()).toEqual({ ok: true, finished: true })
    expect(fill.validateAll()).toEqual([])
  })

  it('only navigates to steps already reached', () => {
    const fill = useFormFill(form)

    fill.goTo('summary')
    expect(fill.currentStep.value?.id).toBe('company')

    fill.setValue(groupId(fill, 'company'), 'name', 'Acme')
    fill.continueStep()
    fill.goTo('company')
    expect(fill.currentStep.value?.id).toBe('company')
  })

  it('treats a saved form as fully reached and completed', () => {
    const fill = useFormFill(
      form,
      answers([{ id: 'g', step: 'company', values: { name: 'Acme' } }]),
    )

    expect(fill.reached.value).toEqual(['company', 'people', 'extra', 'summary'])
    expect(fill.completed.value).toHaveLength(4)
    fill.goTo('summary')
    expect(fill.currentStep.value?.id).toBe('summary')
  })

  it('moves off a step that logic hides', () => {
    const fill = useFormFill(
      schema(
        [step('a'), step('b')],
        [item('flag', 'a', 'checkbox'), item('x', 'b')],
        [rule('flag', true, [{ type: 'hide_step', target: 'a' }])],
      ),
    )

    fill.setValue(groupId(fill, 'a'), 'flag', true)

    expect(fill.currentStep.value?.id).toBe('b')
  })

  it('adds groups to repeatable steps and keeps at least one', () => {
    const fill = useFormFill(form)

    fill.goTo('people')
    fill.setValue(groupId(fill, 'company'), 'name', 'Acme')
    fill.continueStep()

    const added = fill.addGroup('people')
    expect(fill.groupsFor('people').map((g) => g.order)).toEqual([0, 1])

    fill.removeGroup(added)
    fill.removeGroup(groupId(fill, 'people'))
    expect(fill.groupsFor('people')).toHaveLength(1)
  })

  it('builds labels from other answers and returns a detached payload', () => {
    const fill = useFormFill(form)
    const company = groupId(fill, 'company')

    fill.setValue(company, 'name2', 'Acme')
    fill.setValue(company, 'name', 'Acme')
    fill.continueStep()

    const person = form.items.find((i) => i.id === 'person')!
    expect(fill.labelFor(person, groupId(fill, 'people'))).toBe(
      'Person of {name}'.replace('{name}', 'Acme'),
    )

    const payload = fill.toPayload()
    payload.steps[0]!.items.length = 0
    expect(fill.toPayload().steps[0]!.items.length).toBeGreaterThan(0)
  })
})
