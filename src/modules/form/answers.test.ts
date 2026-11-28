import { describe, expect, it } from 'vitest'
import { answers, item, schema, step } from '@/test/fixtures/form'
import {
  addGroup,
  ensureGroup,
  getValue,
  groupsOf,
  normalizeAnswers,
  removeGroup,
  setItem,
} from './answers'

describe('setItem', () => {
  const start = answers([{ id: 'g', step: 's', values: { a: 'one' } }])

  it('updates or adds an item without mutating the input', () => {
    const updated = setItem(start, 'g', 'a', 'two')
    const added = setItem(updated, 'g', 'b', 'x')

    expect(getValue(start, 'g', 'a')).toBe('one')
    expect(getValue(updated, 'g', 'a')).toBe('two')
    expect(added.steps[0]!.items).toHaveLength(2)
  })

  it('keeps existing metadata and only overwrites what is given', () => {
    const first = setItem(start, 'g', 'a', 'x', { label: 'Label', date: '2024-01-01' })
    const second = setItem(first, 'g', 'a', 'y', { date: null })

    expect(second.steps[0]!.items[0]).toEqual({
      item_id: 'a',
      value: 'y',
      label: 'Label',
      date: null,
    })
  })

  it('ignores unknown groups', () => {
    expect(setItem(start, 'nope', 'a', 'x')).toEqual(start)
  })
})

describe('groups', () => {
  it('adds groups in order and reuses the first one on ensureGroup', () => {
    const ids = ['a', 'b', 'c']
    const next = () => ids.shift()!
    const first = ensureGroup({ steps: [] }, 's', next)
    const again = ensureGroup(first.answers, 's', next)
    const second = addGroup(again.answers, 's', next)

    expect(again.groupId).toBe('a')
    expect(groupsOf(second.answers, 's').map((group) => [group.group_id, group.order])).toEqual([
      ['a', 0],
      ['b', 1],
    ])
  })

  it('renumbers the remaining groups of a step when one is removed', () => {
    const start = answers([
      { id: 'a', step: 's' },
      { id: 'b', step: 's' },
      { id: 'c', step: 's' },
      { id: 'x', step: 'other' },
    ])
    const result = removeGroup(start, 'a')

    expect(groupsOf(result, 's').map((group) => [group.group_id, group.order])).toEqual([
      ['b', 0],
      ['c', 1],
    ])
    expect(groupsOf(result, 'other')).toHaveLength(1)
    expect(removeGroup(start, 'missing')).toBe(start)
  })
})

describe('normalizeAnswers', () => {
  const form = schema([step('s')], [item('on', 's', 'checkbox'), item('amount', 's', 'payment')])

  it('coerces stored checkbox and payment values', () => {
    const raw = answers([{ id: 'g', step: 's', values: { on: 1, amount: { value: '12.5' } } }])
    const result = normalizeAnswers(form, raw)

    expect(getValue(result, 'g', 'on')).toBe(true)
    expect(getValue(result, 'g', 'amount')).toBe(12.5)
    expect(getValue(raw, 'g', 'on')).toBe(1)
  })

  it('keeps unknown items and returns empty answers for anything unusable', () => {
    const raw = answers([{ id: 'g', step: 's', values: { ghost: 'x' } }])

    expect(getValue(normalizeAnswers(form, raw), 'g', 'ghost')).toBe('x')
    expect(normalizeAnswers(form, null)).toEqual({ steps: [] })
    expect(normalizeAnswers(form, { steps: 'nope' })).toEqual({ steps: [] })
  })
})
