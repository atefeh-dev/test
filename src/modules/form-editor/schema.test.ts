import { describe, expect, it } from 'vitest'
import { item, rule, schema, step } from '@/test/fixtures/form'
import {
  addItem,
  addSignature,
  addStep,
  deleteItem,
  deleteStep,
  logicOf,
  moveItem,
  moveSignature,
  moveStep,
  normalizeSchema,
  removeSignature,
  setItemLogic,
  updateItem,
  updateSignature,
  updateStep,
  validateSchema,
} from './schema'

const base = () =>
  schema(
    [step('s1'), step('s2')],
    [item('a', 's1', 'checkbox'), item('b', 's1'), item('c', 's2')],
    [
      rule('a', true, [
        { type: 'hide_item', target: 'b' },
        { type: 'hide_step', target: 's2' },
      ]),
      rule('c', 'x', [{ type: 'hide_item', target: 'a' }]),
    ],
  )

describe('normalizeSchema', () => {
  it('turns anything unusable into a valid empty schema with one step', () => {
    for (const raw of [null, undefined, {}, [], 'x']) {
      const result = normalizeSchema(raw)

      expect(result.steps).toHaveLength(1)
      expect(result.items).toEqual([])
      expect(result.logic).toEqual([])
      expect(result.signatures).toEqual([])
    }
  })

  it('moves rules stored on items into the schema logic and strips them from the items', () => {
    const conditions = [
      {
        value: true,
        compare: 'eq' as const,
        actions: [{ type: 'hide_item' as const, target: 'b' }],
      },
    ]
    const result = normalizeSchema({
      steps: [step('s1')],
      items: [item('a', 's1', 'checkbox', { logic: { conditions } }), item('b', 's1')],
    })

    expect(result.logic).toEqual([{ source: 'a', conditions }])
    expect(result.items.every((entry) => !('logic' in entry))).toBe(true)
  })

  it('keeps an existing logic list and signatures', () => {
    const given = base()
    const result = normalizeSchema({
      ...given,
      signatures: [{ type: 'field', value: 'v', label: 'L' }],
    })

    expect(result.logic).toEqual(given.logic)
    expect(result.signatures).toHaveLength(1)
  })
})

describe('steps', () => {
  it('adds, updates and moves steps without mutating the input', () => {
    const start = base()
    const { schema: added, step: created } = addStep(start, { title: 'New', repeatable: true })
    const renamed = updateStep(added, created.id, { title: 'Renamed' })
    const moved = moveStep(renamed, created.id, -1)

    expect(start.steps).toHaveLength(2)
    expect(moved.steps.map((entry) => entry.title)).toEqual(['s1', 'Renamed', 's2'])
    expect(moveStep(start, 's1', -1)).toEqual(start)
  })

  it('deletes a step with its items and every rule that touches them', () => {
    const result = deleteStep(base(), 's2')

    expect(result.steps.map((entry) => entry.id)).toEqual(['s1'])
    expect(result.items.map((entry) => entry.id)).toEqual(['a', 'b'])
    expect(result.logic).toEqual([
      {
        source: 'a',
        conditions: [{ value: true, compare: 'eq', actions: [{ type: 'hide_item', target: 'b' }] }],
      },
    ])
  })

  it('never deletes the last step', () => {
    const only = schema([step('s1')], [])

    expect(deleteStep(only, 's1')).toBe(only)
  })
})

describe('items', () => {
  it('adds items with readable defaults and unique keys', () => {
    const first = addItem(schema([step('s1')], []), 's1', 'text')
    const second = addItem(first.schema, 's1', 'text')
    const third = addItem(second.schema, 's1', 'text', { key: 'custom', title: 'Name' })

    expect(first.item).toMatchObject({
      step: 's1',
      type: 'text',
      title: 'text #1',
      key: 'text_1',
      hide: false,
    })
    expect(second.item.key).toBe('text_2')
    expect(third.item).toMatchObject({ key: 'custom', title: 'Name' })
  })

  it('does not reuse a key that is already taken', () => {
    const start = schema([step('s1')], [item('x', 's1', 'text', { key: 'text_2' })])

    expect(addItem(start, 's1', 'text').item.key).toBe('text_3')
  })

  it('updates items', () => {
    expect(updateItem(base(), 'b', { title: 'Renamed' }).items[1]!.title).toBe('Renamed')
  })

  it('deletes an item and the rules that use it as a source or a target', () => {
    const result = deleteItem(base(), 'b')

    expect(result.items.map((entry) => entry.id)).toEqual(['a', 'c'])
    expect(logicOf(result, 'a')).toEqual([
      { value: true, compare: 'eq', actions: [{ type: 'hide_step', target: 's2' }] },
    ])
    expect(deleteItem(base(), 'a').logic).toEqual([])
  })

  it('moves an item only among the items of its own step', () => {
    const start = schema(
      [step('s1'), step('s2')],
      [item('a', 's1'), item('x', 's2'), item('b', 's1'), item('c', 's1')],
    )

    expect(moveItem(start, 'b', -1).items.map((entry) => entry.id)).toEqual(['b', 'x', 'a', 'c'])
    expect(moveItem(start, 'b', 1).items.map((entry) => entry.id)).toEqual(['a', 'x', 'c', 'b'])
    expect(moveItem(start, 'a', -1)).toBe(start)
    expect(moveItem(start, 'c', 1)).toBe(start)
  })
})

describe('logic and signatures', () => {
  it('replaces the rules of one source and removes them when none are left', () => {
    const conditions = [
      {
        value: 'y',
        compare: 'neq' as const,
        actions: [{ type: 'show_item' as const, target: 'c' }],
      },
    ]
    const replaced = setItemLogic(base(), 'a', conditions)

    expect(logicOf(replaced, 'a')).toEqual(conditions)
    expect(replaced.logic).toHaveLength(2)
    expect(setItemLogic(replaced, 'a', []).logic?.map((entry) => entry.source)).toEqual(['c'])
  })

  it('edits and orders signatures', () => {
    let result = addSignature(schema([step('s')], []), { type: 'record', value: '1', label: 'One' })
    result = addSignature(result, { type: 'field', value: '2', label: 'Two' })
    result = updateSignature(result, 0, { label: 'First' })
    result = moveSignature(result, 1, -1)

    expect(result.signatures?.map((entry) => entry.label)).toEqual(['Two', 'First'])
    expect(removeSignature(result, 0).signatures).toHaveLength(1)
  })
})

describe('validateSchema', () => {
  const issues = (...items: ReturnType<typeof item>[]) =>
    validateSchema(schema([step('s')], items)).map((issue) => [issue.itemId, issue.code])

  it('requires a label and unique keys', () => {
    expect(issues(item('a', 's', 'text', { title: '  ' }))).toEqual([['a', 'title_required']])
    expect(
      issues(item('a', 's', 'text', { key: 'k' }), item('b', 's', 'text', { key: 'k' })),
    ).toEqual([
      ['a', 'duplicate_key'],
      ['b', 'duplicate_key'],
    ])
  })

  it('checks text length limits', () => {
    expect(issues(item('a', 's', 'text', { meta: { minlength: 0 } }))).toEqual([
      ['a', 'length_invalid'],
    ])
    expect(issues(item('a', 's', 'note', { meta: { maxlength: 2.5 } }))).toEqual([
      ['a', 'length_invalid'],
    ])
    expect(issues(item('a', 's', 'text', { meta: { minlength: 5, maxlength: 3 } }))).toEqual([
      ['a', 'length_range'],
    ])
    expect(issues(item('a', 's', 'text', { meta: { minlength: 2, maxlength: 9 } }))).toEqual([])
  })

  it('checks number bounds', () => {
    expect(issues(item('a', 's', 'number', { meta: { min: Number.NaN } }))).toEqual([
      ['a', 'number_invalid'],
    ])
    expect(issues(item('a', 's', 'number', { meta: { min: 10, max: 1 } }))).toEqual([
      ['a', 'number_range'],
    ])
    expect(issues(item('a', 's', 'number', { meta: { min: -5, max: 5 } }))).toEqual([])
  })
})
