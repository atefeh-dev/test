import { getValue, groupsOf, getItem } from './answers'
import { isItemVisible, isStepVisible, type Visibility } from './logic'
import { processLabel } from './labels'
import type { FormAnswers, FormItem, FormSchema } from './types'

export interface ReviewLabels {
  yes: string
  no: string
  empty: string
  date: (value: string) => string
}

export interface ReviewRow {
  itemId: string
  title: string
  display: string
}

export interface ReviewGroup {
  groupId: string
  index: number
  rows: ReviewRow[]
}

export interface ReviewStep {
  stepId: string
  title: string
  repeatable: boolean
  groups: ReviewGroup[]
}

const blank = (value: unknown) =>
  value === null ||
  value === undefined ||
  value === '' ||
  (Array.isArray(value) && value.length === 0)

function display(
  item: FormItem,
  value: unknown,
  label: string | undefined,
  date: string | null | undefined,
  labels: ReviewLabels,
) {
  if (item.type === 'checkbox') return value === true ? labels.yes : labels.no
  if (blank(value)) return labels.empty

  switch (item.type) {
    case 'list':
    case 'dynamic_list':
      return label || String(value)
    case 'date':
      return labels.date(String(value))
    case 'payment':
      return date ? `${value} (${labels.date(date)})` : String(value)
    default:
      return String(value)
  }
}

export function buildReview(
  schema: FormSchema,
  answers: FormAnswers,
  visibility: Visibility,
  labels: ReviewLabels,
): ReviewStep[] {
  return schema.steps
    .filter((step) => isStepVisible(visibility, step.id))
    .flatMap((step) => {
      const groups = groupsOf(answers, step.id)

      if (groups.length === 0) return []

      return [
        {
          stepId: step.id,
          title: step.title,
          repeatable: step.repeatable === true,
          groups: groups.map((group, index) => ({
            groupId: group.group_id,
            index,
            rows: schema.items
              .filter(
                (item) =>
                  item.step === step.id && isItemVisible(visibility, group.group_id, item.id),
              )
              .map((item) => {
                const stored = getItem(answers, group.group_id, item.id)

                return {
                  itemId: item.id,
                  title: processLabel(item.title, item, group.group_id, schema, answers),
                  display: display(
                    item,
                    getValue(answers, group.group_id, item.id),
                    stored?.label,
                    stored?.date,
                    labels,
                  ),
                }
              }),
          })),
        },
      ]
    })
}
