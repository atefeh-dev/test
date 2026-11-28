import { generateId } from '@/core/utils/uuid'
import type {
  FormItem,
  FormItemType,
  FormLogic,
  FormSchema,
  FormSignature,
  FormStep,
  LogicCondition,
} from '@/modules/form'

const withoutLogic = (item: FormItem): FormItem => {
  const { logic, ...rest } = item
  void logic
  return rest as FormItem
}

export function normalizeSchema(raw: unknown): FormSchema {
  const source = raw && typeof raw === 'object' ? (raw as Partial<FormSchema>) : {}
  const items = Array.isArray(source.items) ? source.items : []
  const logic: FormLogic[] = source.logic?.length
    ? source.logic
    : items.flatMap((item) =>
        item.logic?.conditions?.length
          ? [{ source: item.id, conditions: item.logic.conditions }]
          : [],
      )

  return {
    steps: source.steps?.length ? source.steps : [{ id: generateId(), title: 'Step 1' }],
    items: items.map(withoutLogic),
    logic,
    signatures: source.signatures ?? [],
  }
}

const swap = <T>(list: readonly T[], from: number, to: number): T[] => {
  if (from < 0 || to < 0 || from >= list.length || to >= list.length) return [...list]

  const next = [...list]
  ;[next[from], next[to]] = [next[to] as T, next[from] as T]

  return next
}

function pruneLogic(
  logic: readonly FormLogic[] | undefined,
  removed: ReadonlySet<string>,
): FormLogic[] {
  return (logic ?? [])
    .filter((entry) => !removed.has(entry.source))
    .map((entry) => ({
      ...entry,
      conditions: entry.conditions
        .map((condition) => ({
          ...condition,
          actions: condition.actions.filter((action) => !removed.has(action.target)),
        }))
        .filter((condition) => condition.actions.length > 0),
    }))
    .filter((entry) => entry.conditions.length > 0)
}

export function addStep(
  schema: FormSchema,
  step: Partial<Omit<FormStep, 'id'>> & { title: string },
): { schema: FormSchema; step: FormStep } {
  const created: FormStep = { id: generateId(), ...step }

  return { schema: { ...schema, steps: [...schema.steps, created] }, step: created }
}

export const updateStep = (
  schema: FormSchema,
  stepId: string,
  patch: Partial<Omit<FormStep, 'id'>>,
): FormSchema => ({
  ...schema,
  steps: schema.steps.map((step) => (step.id === stepId ? { ...step, ...patch } : step)),
})

export function deleteStep(schema: FormSchema, stepId: string): FormSchema {
  if (schema.steps.length <= 1) return schema

  const removed = new Set([
    stepId,
    ...schema.items.filter((item) => item.step === stepId).map((item) => item.id),
  ])

  return {
    ...schema,
    steps: schema.steps.filter((step) => step.id !== stepId),
    items: schema.items.filter((item) => item.step !== stepId),
    logic: pruneLogic(schema.logic, removed),
  }
}

export const moveStep = (schema: FormSchema, stepId: string, delta: number): FormSchema => {
  const index = schema.steps.findIndex((step) => step.id === stepId)
  return { ...schema, steps: swap(schema.steps, index, index + delta) }
}

export function uniqueKey(schema: FormSchema, base: string): string {
  const keys = new Set(schema.items.map((item) => item.key))
  let number = schema.items.filter((item) => item.key.startsWith(`${base}_`)).length + 1

  while (keys.has(`${base}_${number}`)) number++

  return `${base}_${number}`
}

export function addItem(
  schema: FormSchema,
  stepId: string,
  type: FormItemType,
  patch: Partial<Omit<FormItem, 'id' | 'step' | 'type'>> = {},
): { schema: FormSchema; item: FormItem } {
  const number = schema.items.filter((item) => item.type === type).length + 1
  const item = {
    id: generateId(),
    step: stepId,
    type,
    title: `${type} #${number}`,
    key: uniqueKey(schema, type),
    readonly: false,
    hide: false,
    ...patch,
  } as FormItem

  return { schema: { ...schema, items: [...schema.items, item] }, item }
}

export const updateItem = (
  schema: FormSchema,
  itemId: string,
  patch: Partial<Omit<FormItem, 'id'>>,
): FormSchema => ({
  ...schema,
  items: schema.items.map((item) =>
    item.id === itemId ? ({ ...item, ...patch } as FormItem) : item,
  ),
})

export const deleteItem = (schema: FormSchema, itemId: string): FormSchema => ({
  ...schema,
  items: schema.items.filter((item) => item.id !== itemId),
  logic: pruneLogic(schema.logic, new Set([itemId])),
})

export function moveItem(schema: FormSchema, itemId: string, delta: number): FormSchema {
  const item = schema.items.find((candidate) => candidate.id === itemId)

  if (!item) return schema

  const siblings = schema.items.filter((candidate) => candidate.step === item.step)
  const neighbour = siblings[siblings.findIndex((candidate) => candidate.id === itemId) + delta]

  if (!neighbour) return schema

  return {
    ...schema,
    items: swap(schema.items, schema.items.indexOf(item), schema.items.indexOf(neighbour)),
  }
}

export const logicOf = (schema: FormSchema, sourceId: string): LogicCondition[] =>
  schema.logic?.find((entry) => entry.source === sourceId)?.conditions ?? []

export function setItemLogic(
  schema: FormSchema,
  sourceId: string,
  conditions: LogicCondition[],
): FormSchema {
  const others = (schema.logic ?? []).filter((entry) => entry.source !== sourceId)

  return {
    ...schema,
    logic: conditions.length > 0 ? [...others, { source: sourceId, conditions }] : others,
  }
}

export const addSignature = (schema: FormSchema, signature: FormSignature): FormSchema => ({
  ...schema,
  signatures: [...(schema.signatures ?? []), signature],
})

export const removeSignature = (schema: FormSchema, index: number): FormSchema => ({
  ...schema,
  signatures: (schema.signatures ?? []).filter((_, position) => position !== index),
})

export const updateSignature = (
  schema: FormSchema,
  index: number,
  patch: Partial<FormSignature>,
): FormSchema => ({
  ...schema,
  signatures: (schema.signatures ?? []).map((signature, position) =>
    position === index ? { ...signature, ...patch } : signature,
  ),
})

export const moveSignature = (schema: FormSchema, index: number, delta: number): FormSchema => ({
  ...schema,
  signatures: swap(schema.signatures ?? [], index, index + delta),
})

export type SchemaIssueCode =
  | 'title_required'
  | 'duplicate_key'
  | 'length_invalid'
  | 'length_range'
  | 'number_invalid'
  | 'number_range'

export interface SchemaIssue {
  itemId: string
  code: SchemaIssueCode
}

const filled = (value: unknown) => value !== undefined && value !== null && value !== ''
const numeric = (value: unknown) => filled(value) && Number.isFinite(Number(value))
const wholeAtLeastOne = (value: unknown) =>
  numeric(value) && Number.isInteger(Number(value)) && Number(value) >= 1

export function validateSchema(schema: FormSchema): SchemaIssue[] {
  const keyCounts = new Map<string, number>()
  schema.items.forEach((item) => keyCounts.set(item.key, (keyCounts.get(item.key) ?? 0) + 1))

  return schema.items.flatMap((item): SchemaIssue[] => {
    const issues: SchemaIssue[] = []
    const add = (code: SchemaIssueCode) => issues.push({ itemId: item.id, code })

    if (item.title.trim() === '') add('title_required')
    if ((keyCounts.get(item.key) ?? 0) > 1) add('duplicate_key')

    if (item.type === 'text' || item.type === 'note') {
      const { minlength, maxlength } = item.meta ?? {}

      if (
        (filled(minlength) && !wholeAtLeastOne(minlength)) ||
        (filled(maxlength) && !wholeAtLeastOne(maxlength))
      ) {
        add('length_invalid')
      } else if (
        filled(maxlength) &&
        Number(maxlength) < (filled(minlength) ? Number(minlength) : 1)
      ) {
        add('length_range')
      }
    }

    if (item.type === 'number') {
      const { min, max } = item.meta ?? {}

      if ((filled(min) && !numeric(min)) || (filled(max) && !numeric(max))) add('number_invalid')
      else if (numeric(min) && numeric(max) && Number(max) < Number(min)) add('number_range')
    }

    return issues
  })
}
