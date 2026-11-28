import type { FormItem, FormItemType } from './types'

export interface ItemTypeDefinition {
  defaultValue: unknown
  isEmpty: (value: unknown) => boolean
  normalize: (value: unknown) => unknown
}

const blank = (value: unknown) =>
  value === null ||
  value === undefined ||
  (typeof value === 'string' && value.trim() === '') ||
  (Array.isArray(value) && value.length === 0)

const identity = (value: unknown) => value

const text: ItemTypeDefinition = { defaultValue: null, isEmpty: blank, normalize: identity }

const numeric = (value: unknown): number | null => {
  const source =
    typeof value === 'object' && value !== null && 'value' in value ? value.value : value
  if (source === null || source === undefined || source === '') return null
  const parsed = typeof source === 'number' ? source : Number(source)
  return Number.isNaN(parsed) ? null : parsed
}

export const ITEM_TYPES: Record<FormItemType, ItemTypeDefinition> = {
  text,
  note: text,
  list: text,
  dynamic_list: text,
  date: text,
  number: { defaultValue: null, isEmpty: (value) => numeric(value) === null, normalize: numeric },
  payment: { defaultValue: null, isEmpty: (value) => numeric(value) === null, normalize: numeric },
  checkbox: {
    defaultValue: false,
    isEmpty: (value) => value !== true,
    normalize: (value) => {
      if (value === null || value === undefined || typeof value === 'boolean') return value
      if (typeof value === 'number') return value === 1
      if (typeof value === 'string') return value === '1' || value.toLowerCase() === 'true'
      return Boolean(value)
    },
  },
}

export const defaultItemValue = (item: Pick<FormItem, 'type'>): unknown =>
  ITEM_TYPES[item.type].defaultValue

export const isItemEmpty = (item: Pick<FormItem, 'type'>, value: unknown): boolean =>
  ITEM_TYPES[item.type].isEmpty(value)
