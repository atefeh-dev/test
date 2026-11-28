import { describe, expect, it } from 'vitest'
import { answers, item, rule, schema, step } from '@/test/fixtures/form'
import { computeVisibility, evaluateCondition, isItemVisible, isStepVisible } from './logic'

describe('evaluateCondition', () => {
  it('compares checkbox-like values the way the backend stores them', () => {
    const isOn = { value: true, compare: 'eq' as const, actions: [] }

    expect(evaluateCondition(isOn, true)).toBe(true)
    expect(evaluateCondition(isOn, 1)).toBe(true)
    expect(evaluateCondition(isOn, '1')).toBe(true)
    expect(evaluateCondition(isOn, false)).toBe(false)
    expect(evaluateCondition({ ...isOn, value: 0 }, false)).toBe(true)
  })

  it('supports eq and neq and rejects unknown operators', () => {
    expect(evaluateCondition({ value: 'a', compare: 'neq', actions: [] }, 'b')).toBe(true)
    expect(evaluateCondition({ value: 'a', compare: 'eq', actions: [] }, 'b')).toBe(false)
    expect(evaluateCondition({ value: 'a', compare: 'gt' as never, actions: [] }, 'a')).toBe(false)
  })
})

describe('computeVisibility', () => {
  const steps = [step('s1'), step('s2'), step('s3', { hide: true })]
  const items = [item('flag', 's1', 'checkbox'), item('detail', 's1'), item('other', 's2')]

  it('hides and shows items from rules, leaving others alone', () => {
    const form = schema(steps, items, [
      rule('flag', true, [{ type: 'hide_item', target: 'detail' }]),
    ])

    const off = computeVisibility(
      form,
      answers([{ id: 'g1', step: 's1', values: { flag: false } }]),
    )
    const on = computeVisibility(form, answers([{ id: 'g1', step: 's1', values: { flag: true } }]))

    expect(isItemVisible(off, 'g1', 'detail')).toBe(true)
    expect(isItemVisible(on, 'g1', 'detail')).toBe(false)
    expect(isItemVisible(on, 'g1', 'flag')).toBe(true)
  })

  it('uses the hide property as the default state and lets a show rule reveal it', () => {
    const form = schema(steps, items, [rule('flag', true, [{ type: 'show_step', target: 's3' }])])

    const off = computeVisibility(
      form,
      answers([{ id: 'g1', step: 's1', values: { flag: false } }]),
    )
    const on = computeVisibility(form, answers([{ id: 'g1', step: 's1', values: { flag: true } }]))

    expect(isStepVisible(off, 's3')).toBe(false)
    expect(isStepVisible(on, 's3')).toBe(true)
  })

  it('lets show win over hide when both match', () => {
    const form = schema(steps, items, [
      rule('flag', true, [{ type: 'hide_step', target: 's2' }]),
      rule('detail', 'x', [{ type: 'show_step', target: 's2' }]),
    ])

    const result = computeVisibility(
      form,
      answers([{ id: 'g1', step: 's1', values: { flag: true, detail: 'x' } }]),
    )

    expect(isStepVisible(result, 's2')).toBe(true)
  })

  it('treats a source without answers as having its default value', () => {
    const form = schema(steps, items, [rule('flag', false, [{ type: 'hide_step', target: 's2' }])])

    expect(isStepVisible(computeVisibility(form, answers([])), 's2')).toBe(false)
  })

  it('evaluates rules inside a repeatable step per group', () => {
    const form = schema(
      [step('people', { repeatable: true })],
      [item('married', 'people', 'checkbox'), item('spouse', 'people')],
      [rule('married', false, [{ type: 'hide_item', target: 'spouse' }])],
    )

    const result = computeVisibility(
      form,
      answers([
        { id: 'a', step: 'people', values: { married: true } },
        { id: 'b', step: 'people', values: { married: false } },
      ]),
    )

    expect(isItemVisible(result, 'a', 'spouse')).toBe(true)
    expect(isItemVisible(result, 'b', 'spouse')).toBe(false)
  })

  it('lets any group of a repeatable source trigger a rule on a global target', () => {
    const form = schema(
      [step('people', { repeatable: true }), step('summary')],
      [item('minor', 'people', 'checkbox')],
      [rule('minor', true, [{ type: 'hide_step', target: 'summary' }])],
    )

    const some = computeVisibility(
      form,
      answers([
        { id: 'a', step: 'people', values: { minor: false } },
        { id: 'b', step: 'people', values: { minor: true } },
      ]),
    )
    const none = computeVisibility(
      form,
      answers([{ id: 'a', step: 'people', values: { minor: false } }]),
    )

    expect(isStepVisible(some, 'summary')).toBe(false)
    expect(isStepVisible(none, 'summary')).toBe(true)
  })

  it('does not let a non-repeatable item affect items in a repeatable step', () => {
    const form = schema(
      [step('main'), step('people', { repeatable: true })],
      [item('flag', 'main', 'checkbox'), item('name', 'people')],
      [rule('flag', true, [{ type: 'hide_item', target: 'name' }])],
    )

    const result = computeVisibility(
      form,
      answers([
        { id: 'm', step: 'main', values: { flag: true } },
        { id: 'p', step: 'people' },
      ]),
    )

    expect(isItemVisible(result, 'p', 'name')).toBe(true)
  })

  it('applies an item hide property in every group', () => {
    const form = schema([step('s1')], [item('secret', 's1', 'text', { hide: true })])

    expect(
      isItemVisible(computeVisibility(form, answers([{ id: 'g', step: 's1' }])), 'g', 'secret'),
    ).toBe(false)
  })

  it('falls back to rules stored on the items when the schema has no logic list', () => {
    const form = {
      steps: [step('s1')],
      items: [
        item('flag', 's1', 'checkbox', {
          logic: {
            conditions: [
              { value: true, compare: 'eq', actions: [{ type: 'hide_item', target: 'detail' }] },
            ],
          },
        }),
        item('detail', 's1'),
      ],
    }

    const result = computeVisibility(
      form,
      answers([{ id: 'g', step: 's1', values: { flag: true } }]),
    )

    expect(isItemVisible(result, 'g', 'detail')).toBe(false)
  })

  it('ignores rules whose source or target does not exist', () => {
    const form = schema(
      [step('s1')],
      [item('a', 's1')],
      [
        rule('ghost', true, [{ type: 'hide_item', target: 'a' }]),
        rule('a', 'x', [{ type: 'hide_item', target: 'nope' }]),
      ],
    )

    expect(() =>
      computeVisibility(form, answers([{ id: 'g', step: 's1', values: { a: 'x' } }])),
    ).not.toThrow()
  })
})
