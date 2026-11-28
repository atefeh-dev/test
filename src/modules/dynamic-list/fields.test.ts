import { describe, expect, it } from 'vitest'
import {
  buildRecordTitle,
  columnFields,
  defaultFieldValue,
  displayValue,
  fieldConstraints,
  holdsMany,
  normalizeValues,
  updateSchema,
} from './fields'
import type { DynamicListField, FieldSchema, FieldType } from './types'

const field = (
  key: string,
  type: FieldType = 'text',
  schema: FieldSchema | null = null,
  order = 0,
): DynamicListField => ({ id: key, key, name: key, type, order, schema })

describe('field values', () => {
  it('knows which fields hold several values', () => {
    expect(holdsMany(field('a'))).toBe(false)
    expect(holdsMany(field('a', 'text', { multiple: true }))).toBe(true)
    expect(holdsMany(field('a', 'list', { type: 'checkbox' }))).toBe(true)
    expect(holdsMany(field('a', 'list', { type: 'radio' }))).toBe(false)
  })

  it('derives an empty value from the field type', () => {
    expect(defaultFieldValue(field('a'))).toBeNull()
    expect(defaultFieldValue(field('a', 'checkbox'))).toBe(false)
    expect(defaultFieldValue(field('a', 'date', { multiple: true }))).toEqual([])
  })

  it('normalizes stored values against the list fields', () => {
    const fields = [
      field('name'),
      field('tags', 'text', { multiple: true }),
      field('active', 'checkbox'),
    ]
    const stored = { name: 'Ada', tags: ['x'], extra: 'ignored' }
    const values = normalizeValues(fields, stored)

    expect(values).toEqual({ name: 'Ada', tags: ['x'], active: false })
    expect(values.tags).not.toBe(stored.tags)
    expect(normalizeValues(fields, null)).toEqual({ name: null, tags: [], active: false })
  })
})

describe('record title', () => {
  const fields = [
    field('last', 'text', { is_label: true }, 2),
    field('first', 'text', { is_label: true }, 1),
    field('age', 'number', null, 3),
  ]

  it('joins label fields in field order and skips empty values', () => {
    expect(buildRecordTitle(fields, { first: 'Ada', last: 'Lovelace', age: 36 })).toBe(
      'Ada Lovelace',
    )
    expect(buildRecordTitle(fields, { first: 'Ada', last: '' })).toBe('Ada')
  })

  it('flattens multiple values and returns undefined without any label', () => {
    expect(
      buildRecordTitle([field('n', 'text', { is_label: true, multiple: true })], { n: ['a', 'b'] }),
    ).toBe('a b')
    expect(buildRecordTitle(fields, {})).toBeUndefined()
    expect(buildRecordTitle([field('age')], { age: 1 })).toBeUndefined()
  })
})

describe('table columns', () => {
  it('keeps ordered column fields that are not labels', () => {
    const list = {
      fields: [
        field('b', 'text', { is_column: true }, 2),
        field('a', 'text', { is_column: true }, 1),
        field('label', 'text', { is_column: true, is_label: true }, 0),
        field('hidden', 'text', null, 3),
      ],
    }

    expect(columnFields(list).map((item) => item.key)).toEqual(['a', 'b'])
    expect(columnFields({})).toEqual([])
  })
})

describe('input constraints and display', () => {
  it('maps the schema to native input attributes', () => {
    expect(
      fieldConstraints(field('n', 'number', { required: true, min: 1, max: 9, is_integer: true })),
    ).toMatchObject({ required: true, min: 1, max: 9, step: 1 })
    expect(fieldConstraints(field('n', 'number'))).toMatchObject({ required: false, step: 'any' })
  })

  it('renders values for tables', () => {
    expect(displayValue(null)).toBe('-')
    expect(displayValue([])).toBe('-')
    expect(displayValue(['a', 'b'])).toBe('a, b')
    expect(displayValue({ a: 1 })).toBe('{"a":1}')
    expect(displayValue(0)).toBe('0')
    expect(displayValue(false)).toBe('false')
  })
})

describe('updateSchema', () => {
  it('keeps booleans, drops empty values and collapses an empty schema to null', () => {
    let schema = updateSchema(null, 'required', false)
    expect(schema).toEqual({ required: false })

    schema = updateSchema(schema, 'minlength', 3)
    expect(schema).toEqual({ required: false, minlength: 3 })

    schema = updateSchema(schema, 'minlength', '')
    schema = updateSchema(schema, 'required', null)
    expect(schema).toBeNull()
  })

  it('does not mutate the previous schema', () => {
    const previous = { required: true }

    updateSchema(previous, 'min', 2)

    expect(previous).toEqual({ required: true })
  })
})
