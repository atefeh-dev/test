import { defaultItemValue } from './item-types'
import { getValue, groupsOf } from './answers'
import type {
  FormAnswers,
  FormItem,
  FormLogic,
  FormSchema,
  FormStep,
  LogicActionType,
  LogicCompare,
  LogicCondition,
} from './types'

export const COMPARATORS: Record<LogicCompare, (value: unknown, expected: unknown) => boolean> = {
  eq: (value, expected) => value === expected,
  neq: (value, expected) => value !== expected,
}

const comparable = (value: unknown): unknown => {
  if (typeof value === 'boolean') return value ? 1 : 0
  if (value === 1 || value === '1') return 1
  if (value === 0 || value === '0') return 0
  return value
}

export function evaluateCondition(condition: LogicCondition, value: unknown): boolean {
  const compare = COMPARATORS[condition.compare]

  return compare ? compare(comparable(value), comparable(condition.value)) : false
}

export const logicEntries = (schema: FormSchema): FormLogic[] =>
  schema.logic?.length
    ? schema.logic
    : schema.items.flatMap((item) =>
        item.logic?.conditions?.length
          ? [{ source: item.id, conditions: item.logic.conditions }]
          : [],
      )

export interface Visibility {
  hiddenSteps: ReadonlySet<string>
  hiddenItems: ReadonlyMap<string, ReadonlySet<string>>
}

export const isStepVisible = (visibility: Visibility, stepId: string) =>
  !visibility.hiddenSteps.has(stepId)

export const isItemVisible = (visibility: Visibility, groupId: string, itemId: string) =>
  !visibility.hiddenItems.get(groupId)?.has(itemId)

const SHOW: LogicActionType[] = ['show_step', 'show_item']

export function computeVisibility(schema: FormSchema, answers: FormAnswers): Visibility {
  const steps = new Map(schema.steps.map((step) => [step.id, step]))
  const items = new Map(schema.items.map((item) => [item.id, item]))
  const entries = logicEntries(schema).filter((entry) => {
    const source = items.get(entry.source)
    return source && steps.has(source.step) && entry.conditions?.length
  })

  const repeatable = (stepId: string) => steps.get(stepId)?.repeatable === true

  const canAffect = (source: FormItem, targetId: string): boolean => {
    if (steps.has(targetId)) return true

    const target = items.get(targetId)

    if (!target || !steps.has(target.step)) return false
    if (!repeatable(source.step)) return !repeatable(target.step)
    return !repeatable(target.step) || source.step === target.step
  }

  const valuesOf = (source: FormItem, scope: string | null): unknown[] => {
    const groups = groupsOf(answers, source.step)

    if (groups.length === 0) return [defaultItemValue(source)]

    const chosen =
      repeatable(source.step) && scope
        ? groups.filter((group) => group.group_id === scope)
        : repeatable(source.step)
          ? groups
          : groups.slice(0, 1)

    return (chosen.length > 0 ? chosen : groups).map(
      (group) => getValue(answers, group.group_id, source.id) ?? defaultItemValue(source),
    )
  }

  const decide = (target: FormStep | FormItem, kind: 'step' | 'item', scope: string | null) => {
    let show = false
    let hide = false

    for (const entry of entries) {
      const source = items.get(entry.source)!

      if (!canAffect(source, target.id)) continue

      const sameRepeatableStep =
        kind === 'item' && repeatable(source.step) && source.step === (target as FormItem).step
      const values = valuesOf(source, sameRepeatableStep ? scope : null)

      for (const condition of entry.conditions) {
        if (!values.some((value) => evaluateCondition(condition, value))) continue

        for (const action of condition.actions) {
          if (action.target !== target.id) continue
          if (!action.type.endsWith(kind)) continue
          if (SHOW.includes(action.type)) show = true
          else hide = true
        }
      }
    }

    if (show) return false
    return hide || target.hide === true
  }

  const hiddenSteps = new Set(
    schema.steps.filter((step) => decide(step, 'step', null)).map((step) => step.id),
  )

  const hiddenItems = new Map<string, ReadonlySet<string>>()

  for (const group of answers.steps) {
    const hidden = schema.items
      .filter((item) => item.step === group.step_id && decide(item, 'item', group.group_id))
      .map((item) => item.id)

    if (hidden.length > 0) hiddenItems.set(group.group_id, new Set(hidden))
  }

  return { hiddenSteps, hiddenItems }
}
