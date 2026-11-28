import type { DynamicList, DynamicListField, FieldSchema, FieldValues, ListDisplay } from './types'

export const fieldSchema = (field: DynamicListField): FieldSchema => field.schema ?? {}

export const sortFields = (fields: readonly DynamicListField[]): DynamicListField[] =>
  [...fields].sort((a, b) => a.order - b.order)

export const listDisplay = (field: DynamicListField): ListDisplay =>
  fieldSchema(field).type ?? 'dropdown'

export const holdsMany = (field: DynamicListField): boolean => {
  const schema = fieldSchema(field)

  if (field.type === 'list') return schema.multiple === true || schema.type === 'checkbox'
  return schema.multiple === true
}

export const defaultFieldValue = (field: DynamicListField): unknown => {
  if (holdsMany(field)) return []
  return field.type === 'checkbox' ? false : null
}

export function normalizeValues(
  fields: readonly DynamicListField[],
  raw: FieldValues | null | undefined,
): FieldValues {
  return Object.fromEntries(
    fields.map((field) => {
      const value = raw?.[field.key]

      if (value === null || value === undefined) return [field.key, defaultFieldValue(field)]
      return [field.key, Array.isArray(value) ? [...value] : value]
    }),
  )
}

export function buildRecordTitle(
  fields: readonly DynamicListField[],
  values: FieldValues,
): string | undefined {
  const parts = sortFields(fields)
    .filter((field) => fieldSchema(field).is_label === true)
    .flatMap((field) => {
      const value = values[field.key]
      return (Array.isArray(value) ? value : [value])
        .filter((item) => item !== undefined && item !== null && item !== '')
        .map(String)
    })

  return parts.length > 0 ? parts.join(' ') : undefined
}

export const columnFields = (list: Pick<DynamicList, 'fields'>): DynamicListField[] =>
  sortFields(list.fields ?? []).filter((field) => {
    const schema = fieldSchema(field)
    return schema.is_column === true && schema.is_label !== true
  })

export interface FieldConstraints {
  required: boolean
  minlength?: number
  maxlength?: number
  min?: number
  max?: number
  step: number | 'any'
  rows?: number
}

export function fieldConstraints(field: DynamicListField): FieldConstraints {
  const schema = fieldSchema(field)

  return {
    required: schema.required === true,
    minlength: schema.minlength,
    maxlength: schema.maxlength,
    min: schema.min,
    max: schema.max,
    step: schema.is_integer ? 1 : 'any',
    rows: schema.rows_count,
  }
}

export function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '-'
  if (Array.isArray(value)) return value.length > 0 ? value.map(String).join(', ') : '-'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export function updateSchema(
  schema: FieldSchema | null,
  key: keyof FieldSchema,
  value: unknown,
): FieldSchema | null {
  const next: Record<string, unknown> = { ...schema }

  if (typeof value === 'boolean') next[key] = value
  else if (value === null || value === undefined || value === '') delete next[key]
  else next[key] = value

  return Object.keys(next).length > 0 ? (next as FieldSchema) : null
}
