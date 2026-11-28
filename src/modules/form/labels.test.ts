import { describe, expect, it } from 'vitest'
import { answers, item, schema, step } from '@/test/fixtures/form'
import { processLabel } from './labels'

describe('processLabel', () => {
  const form = schema(
    [step('main'), step('people', { repeatable: true })],
    [
      item('company-id', 'main', 'text', { key: 'company' }),
      item('first-id', 'people', 'text', { key: 'first' }),
      item('last-id', 'people', 'text', { key: 'last' }),
    ],
  )
  const given = answers([
    { id: 'm', step: 'main', values: { 'company-id': 'Acme' } },
    { id: 'a', step: 'people', values: { 'first-id': 'Ada' } },
    { id: 'b', step: 'people', values: { 'first-id': 'Bob' } },
  ])
  const last = form.items[2]!

  it('uses the same group inside a repeatable step, looking items up by id', () => {
    expect(processLabel('Surname of {first}', last, 'b', form, given)).toBe('Surname of Bob')
  })

  it('uses the first group of another step', () => {
    expect(processLabel('Employee of {company}', last, 'b', form, given)).toBe('Employee of Acme')
    expect(processLabel('{first} works at {company}', form.items[0]!, 'a', form, given)).toBe(
      'Ada works at Acme',
    )
  })

  it('leaves unknown variables and empty labels alone', () => {
    expect(processLabel('Hello {nobody}', last, 'a', form, given)).toBe('Hello {nobody}')
    expect(processLabel('', last, 'a', form, given)).toBe('')
  })

  it('leaves a variable untouched while its step has no answers yet', () => {
    expect(processLabel('{company}', last, 'a', form, answers([]))).toBe('{company}')
  })
})
