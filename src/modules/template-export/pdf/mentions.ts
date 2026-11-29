import type { FormItem, FormSchema } from '@/modules/form'

export interface MentionOption {
  value: string
  label: string
  level: 0 | 1
  disabled: boolean
  parentTitle?: string
}

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const mentionHtml = (id: string, label: string): string =>
  `<span class="mention" data-type="mention" data-id="${escape(id)}" data-label="${escape(label)}" data-mention-suggestion-char="@">@${escape(label)}</span>`

export function mentionOptions(schema: FormSchema | null, stepId?: string | null): MentionOption[] {
  if (!schema) return []

  const repeatable = new Set(schema.steps.filter((step) => step.repeatable).map((step) => step.id))
  const items = schema.items.filter((item) => !repeatable.has(item.step) || item.step === stepId)

  return items.flatMap((item): MentionOption[] => {
    if (item.type === 'dynamic_list') {
      return [
        { value: item.id, label: item.title, level: 0, disabled: true },
        ...(item.meta?.fields ?? []).map((field) => ({
          value: `${item.id}_${field.key || field.id}`,
          label: field.label,
          level: 1 as const,
          disabled: false,
          parentTitle: item.title,
        })),
      ]
    }

    if (item.type === 'payment') {
      return [
        { value: item.id, label: item.title, level: 0, disabled: true },
        {
          value: `${item.id}-date`,
          label: 'date',
          level: 1,
          disabled: false,
          parentTitle: item.title,
        },
        {
          value: `${item.id}-price`,
          label: 'price',
          level: 1,
          disabled: false,
          parentTitle: item.title,
        },
      ]
    }

    return [{ value: item.id, label: item.title, level: 0, disabled: false }]
  })
}

export const mentionLabel = (option: MentionOption): string =>
  option.parentTitle ? `${option.parentTitle}/${option.label}` : option.label

export interface LogicField {
  id: string
  key: string
  label: string
  type: FormItem['type']
}

export function logicFields(schema: FormSchema | null): LogicField[] {
  if (!schema) return []

  const steps = new Set(schema.steps.map((step) => step.id))

  return schema.items
    .filter((item) => steps.has(item.step))
    .map((item) => ({ id: item.id, key: item.key, label: item.title || item.key, type: item.type }))
}
