import { getValue, groupsOf } from './answers'
import type { FormAnswers, FormItem, FormSchema } from './types'

const VARIABLE = /\{([^}]+)\}/g

const format = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export function processLabel(
  title: string,
  item: Pick<FormItem, 'step'>,
  groupId: string,
  schema: FormSchema,
  answers: FormAnswers,
): string {
  if (!title) return title

  const stepOf = (id: string) => schema.steps.find((step) => step.id === id)

  return title.replace(VARIABLE, (match, key: string) => {
    const referenced = schema.items.find((candidate) => candidate.key === key)

    if (!referenced || !stepOf(item.step) || !stepOf(referenced.step)) return match

    const sameRepeatableStep =
      item.step === referenced.step && stepOf(item.step)?.repeatable === true
    const [first] = groupsOf(answers, referenced.step)
    const source = sameRepeatableStep ? groupId : first?.group_id

    return source ? format(getValue(answers, source, referenced.id)) : match
  })
}
