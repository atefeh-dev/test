import { describe, expect, it } from 'vitest'
import { answers, item, rule, schema, step } from '@/test/fixtures/form'
import { computeVisibility } from './logic'
import { buildReview } from './review'

const labels = { yes: 'Yes', no: 'No', empty: '-', date: (value: string) => `D(${value})` }

const form = schema(
  [step('main'), step('people', { repeatable: true }), step('later')],
  [
    item('name', 'main', 'text', { title: 'Company {name}', key: 'name' }),
    item('agree', 'main', 'checkbox'),
    item('secret', 'main', 'text'),
    item('size', 'main', 'list'),
    item('fee', 'main', 'payment'),
    item('start', 'main', 'date'),
    item('person', 'people', 'dynamic_list'),
  ],
  [rule('agree', true, [{ type: 'hide_item', target: 'secret' }])],
)

const given = {
  steps: [
    {
      group_id: 'm',
      step_id: 'main',
      order: 0,
      items: [
        { item_id: 'name', value: 'Acme' },
        { item_id: 'agree', value: true },
        { item_id: 'size', value: 's', label: 'Small' },
        { item_id: 'fee', value: 12, date: '2024-01-01' },
        { item_id: 'start', value: '2024-02-02' },
      ],
    },
    {
      group_id: 'a',
      step_id: 'people',
      order: 0,
      items: [{ item_id: 'person', value: 'r1', label: 'Ada' }],
    },
    { group_id: 'b', step_id: 'people', order: 1, items: [] },
  ],
}

describe('buildReview', () => {
  const review = buildReview(form, given, computeVisibility(form, given), labels)

  it('lists visible steps that have answers, with groups in order', () => {
    expect(review.map((entry) => entry.stepId)).toEqual(['main', 'people'])
    expect(review[1]!.repeatable).toBe(true)
    expect(review[1]!.groups.map((group) => group.index)).toEqual([0, 1])
  })

  it('shows readable values per item type and resolves label variables', () => {
    const rows = Object.fromEntries(review[0]!.groups[0]!.rows.map((row) => [row.itemId, row]))

    expect(rows.name).toEqual({ itemId: 'name', title: 'Company Acme', display: 'Acme' })
    expect(rows.agree!.display).toBe('Yes')
    expect(rows.size!.display).toBe('Small')
    expect(rows.fee!.display).toBe('12 (D(2024-01-01))')
    expect(rows.start!.display).toBe('D(2024-02-02)')
    expect(review[1]!.groups[0]!.rows[0]!.display).toBe('Ada')
  })

  it('skips hidden items and marks unanswered ones', () => {
    expect(review[0]!.groups[0]!.rows.map((row) => row.itemId)).not.toContain('secret')
    expect(review[1]!.groups[1]!.rows[0]!.display).toBe('-')
  })

  it('answers a missing checkbox with no and omits hidden steps', () => {
    const hidden = schema([step('s', { hide: true })], [item('c', 's', 'checkbox')])

    expect(
      buildReview(
        hidden,
        answers([{ id: 'g', step: 's' }]),
        computeVisibility(hidden, answers([{ id: 'g', step: 's' }])),
        labels,
      ),
    ).toEqual([])
    expect(
      buildReview(
        schema([step('s')], [item('c', 's', 'checkbox')]),
        answers([{ id: 'g', step: 's' }]),
        computeVisibility(schema([step('s')], []), answers([])),
        labels,
      )[0]!.groups[0]!.rows[0]!.display,
    ).toBe('No')
  })
})
