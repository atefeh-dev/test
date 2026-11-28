import { generateId } from '@/core/utils/uuid'
import { ITEM_TYPES } from './item-types'
import type { FormAnswerGroup, FormAnswerItem, FormAnswers, FormSchema } from './types'

export interface AnswerMetadata {
  label?: string
  date?: string | null
  parameters?: Record<string, unknown>
}

export const emptyAnswers = (): FormAnswers => ({ steps: [] })

export function normalizeAnswers(schema: FormSchema, raw: unknown): FormAnswers {
  if (!raw || typeof raw !== 'object' || !('steps' in raw) || !Array.isArray(raw.steps)) {
    return emptyAnswers()
  }

  const types = new Map(schema.items.map((item) => [item.id, item.type]))

  return {
    steps: (raw.steps as FormAnswerGroup[]).map((group) => ({
      ...group,
      items: group.items.map((item) => {
        const type = types.get(item.item_id)
        return type ? { ...item, value: ITEM_TYPES[type].normalize(item.value) } : { ...item }
      }),
    })),
  }
}

export const groupsOf = (answers: FormAnswers, stepId: string): FormAnswerGroup[] =>
  answers.steps.filter((group) => group.step_id === stepId).sort((a, b) => a.order - b.order)

export const getItem = (
  answers: FormAnswers,
  groupId: string,
  itemId: string,
): FormAnswerItem | undefined =>
  answers.steps
    .find((group) => group.group_id === groupId)
    ?.items.find((item) => item.item_id === itemId)

export const getValue = (answers: FormAnswers, groupId: string, itemId: string): unknown =>
  getItem(answers, groupId, itemId)?.value ?? null

export function setItem(
  answers: FormAnswers,
  groupId: string,
  itemId: string,
  value: unknown,
  metadata: AnswerMetadata = {},
): FormAnswers {
  const extras = Object.fromEntries(
    Object.entries(metadata).filter(([, extra]) => extra !== undefined),
  )

  return {
    steps: answers.steps.map((group) => {
      if (group.group_id !== groupId) return group

      const exists = group.items.some((item) => item.item_id === itemId)
      const items = exists
        ? group.items.map((item) =>
            item.item_id === itemId ? { ...item, value, ...extras } : item,
          )
        : [...group.items, { item_id: itemId, value, ...extras }]

      return { ...group, items }
    }),
  }
}

export function addGroup(
  answers: FormAnswers,
  stepId: string,
  id: () => string = generateId,
): { answers: FormAnswers; groupId: string } {
  const groupId = id()
  const order = groupsOf(answers, stepId).length

  return {
    groupId,
    answers: {
      steps: [...answers.steps, { group_id: groupId, step_id: stepId, order, items: [] }],
    },
  }
}

export function ensureGroup(
  answers: FormAnswers,
  stepId: string,
  id: () => string = generateId,
): { answers: FormAnswers; groupId: string } {
  const [first] = groupsOf(answers, stepId)

  return first ? { answers, groupId: first.group_id } : addGroup(answers, stepId, id)
}

export function removeGroup(answers: FormAnswers, groupId: string): FormAnswers {
  const removed = answers.steps.find((group) => group.group_id === groupId)

  if (!removed) return answers

  const remaining = answers.steps.filter((group) => group.group_id !== groupId)
  const order = new Map(
    groupsOf({ steps: remaining }, removed.step_id).map((group, index) => [group.group_id, index]),
  )

  return {
    steps: remaining.map((group) =>
      order.has(group.group_id) ? { ...group, order: order.get(group.group_id)! } : group,
    ),
  }
}
