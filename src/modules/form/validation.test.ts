import { describe, expect, it } from 'vitest'
import { answers, item, rule, schema, step } from '@/test/fixtures/form'
import { computeVisibility } from './logic'
import { validateForm, validateStep } from './validation'

const run = (form: ReturnType<typeof schema>, given: ReturnType<typeof answers>) =>
  validateForm(form, given, computeVisibility(form, given))

const codes = (issues: ReturnType<typeof run>) => issues.map((issue) => [issue.itemId, issue.code])

describe('validation', () => {
  it('requires values, treating whitespace as empty and checkboxes as needing a tick', () => {
    const form = schema(
      [step('s')],
      [
        item('name', 's', 'text', { meta: { required: true } }),
        item('agree', 's', 'checkbox', { meta: { required: true } }),
        item('note', 's', 'note'),
      ],
    )

    expect(
      codes(run(form, answers([{ id: 'g', step: 's', values: { name: '  ', agree: false } }]))),
    ).toEqual([
      ['name', 'required'],
      ['agree', 'required'],
    ])
    expect(
      run(form, answers([{ id: 'g', step: 's', values: { name: 'Ada', agree: true } }])),
    ).toEqual([])
  })

  it('checks length, number and payment bounds only for filled values', () => {
    const form = schema(
      [step('s')],
      [
        item('code', 's', 'text', { meta: { minlength: 3, maxlength: 5 } }),
        item('age', 's', 'number', { meta: { min: 18, max: 65 } }),
        item('fee', 's', 'payment'),
      ],
    )

    expect(
      codes(run(form, answers([{ id: 'g', step: 's', values: { code: 'ab', age: 10, fee: 0 } }]))),
    ).toEqual([
      ['code', 'minlength'],
      ['age', 'min'],
      ['fee', 'min_payment'],
    ])
    expect(
      codes(run(form, answers([{ id: 'g', step: 's', values: { code: 'abcdef', age: 70 } }]))),
    ).toEqual([
      ['code', 'maxlength'],
      ['age', 'max'],
    ])
    expect(run(form, answers([{ id: 'g', step: 's' }]))).toEqual([])
  })

  it('validates every group of a repeatable step', () => {
    const form = schema(
      [step('s', { repeatable: true })],
      [item('name', 's', 'text', { meta: { required: true } })],
    )
    const issues = run(
      form,
      answers([
        { id: 'a', step: 's', values: { name: 'x' } },
        { id: 'b', step: 's' },
      ]),
    )

    expect(issues.map((issue) => issue.groupId)).toEqual(['b'])
  })

  it('skips hidden items and hidden steps', () => {
    const form = schema(
      [step('s1'), step('s2')],
      [
        item('flag', 's1', 'checkbox'),
        item('secret', 's1', 'text', { meta: { required: true } }),
        item('later', 's2', 'text', { meta: { required: true } }),
      ],
      [
        rule('flag', true, [
          { type: 'hide_item', target: 'secret' },
          { type: 'hide_step', target: 's2' },
        ]),
      ],
    )
    const given = answers([
      { id: 'g1', step: 's1', values: { flag: true } },
      { id: 'g2', step: 's2' },
    ])

    expect(run(form, given)).toEqual([])
    expect(validateStep(form, given, computeVisibility(form, given), 's2')).toEqual([])
  })
})
