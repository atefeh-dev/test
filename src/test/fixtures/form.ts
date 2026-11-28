import type {
  FormAnswers,
  FormItem,
  FormLogic,
  FormSchema,
  FormStep,
  LogicAction,
  LogicCompare,
} from '@/modules/form'

export const step = (id: string, rest: Partial<FormStep> = {}): FormStep => ({
  id,
  title: id,
  ...rest,
})

export const item = (
  id: string,
  stepId: string,
  type: FormItem['type'] = 'text',
  rest: Partial<FormItem> & { meta?: object } = {},
): FormItem => ({ id, key: id, step: stepId, title: id, type, ...rest }) as FormItem

export const rule = (
  source: string,
  value: unknown,
  actions: LogicAction[],
  compare: LogicCompare = 'eq',
): FormLogic => ({ source, conditions: [{ value, compare, actions }] })

export const schema = (
  steps: FormStep[],
  items: FormItem[],
  logic: FormLogic[] = [],
): FormSchema => ({ steps, items, logic })

export const answers = (
  groups: Array<{ id: string; step: string; values?: Record<string, unknown> }>,
): FormAnswers => ({
  steps: groups.map((group, order) => ({
    group_id: group.id,
    step_id: group.step,
    order,
    items: Object.entries(group.values ?? {}).map(([itemId, value]) => ({
      item_id: itemId,
      value,
    })),
  })),
})
