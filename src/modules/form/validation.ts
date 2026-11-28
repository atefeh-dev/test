import { getValue, groupsOf } from './answers'
import { defaultItemValue, isItemEmpty } from './item-types'
import { isItemVisible, isStepVisible, type Visibility } from './logic'
import type { FormAnswers, FormItem, FormSchema } from './types'

export const MIN_PAYMENT = 0.01

export type IssueCode = 'required' | 'minlength' | 'maxlength' | 'min' | 'max' | 'min_payment'

export interface ValidationIssue {
  stepId: string
  groupId: string
  itemId: string
  code: IssueCode
}

function itemIssue(item: FormItem, value: unknown): IssueCode | null {
  if (isItemEmpty(item, value)) return item.meta?.required ? 'required' : null

  if (item.type === 'text' || item.type === 'note') {
    const length = String(value).length
    if (item.meta?.minlength !== undefined && length < item.meta.minlength) return 'minlength'
    if (item.meta?.maxlength !== undefined && length > item.meta.maxlength) return 'maxlength'
  }

  if (item.type === 'number') {
    const amount = Number(value)
    if (item.meta?.min !== undefined && amount < item.meta.min) return 'min'
    if (item.meta?.max !== undefined && amount > item.meta.max) return 'max'
  }

  if (item.type === 'payment' && Number(value) < MIN_PAYMENT) return 'min_payment'

  return null
}

export function validateStep(
  schema: FormSchema,
  answers: FormAnswers,
  visibility: Visibility,
  stepId: string,
): ValidationIssue[] {
  if (!isStepVisible(visibility, stepId)) return []

  const items = schema.items.filter((item) => item.step === stepId)

  return groupsOf(answers, stepId).flatMap((group) =>
    items.flatMap((item) => {
      if (!isItemVisible(visibility, group.group_id, item.id)) return []

      const value = getValue(answers, group.group_id, item.id) ?? defaultItemValue(item)
      const code = itemIssue(item, value)

      return code ? [{ stepId, groupId: group.group_id, itemId: item.id, code }] : []
    }),
  )
}

export const validateForm = (
  schema: FormSchema,
  answers: FormAnswers,
  visibility: Visibility,
): ValidationIssue[] =>
  schema.steps.flatMap((step) => validateStep(schema, answers, visibility, step.id))
