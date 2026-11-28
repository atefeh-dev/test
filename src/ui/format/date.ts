import type { Calendar } from './calendar'

export interface FormatContext {
  locale: string
  calendar: Calendar
}

export type DateInput = string | number | Date | null | undefined

const calendarId = (calendar: Calendar) => (calendar === 'jalali' ? 'persian' : 'gregory')

const toDate = (value: DateInput): Date | null => {
  if (value === null || value === undefined || value === '') return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(value: DateInput, context: FormatContext): string {
  const date = toDate(value)
  if (!date) return ''

  const parts = new Intl.DateTimeFormat(`en-US-u-ca-${calendarId(context.calendar)}-nu-latn`, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? ''

  return `${part('year')}/${part('month')}/${part('day')}`
}

export function formatLongDate(value: DateInput, context: FormatContext): string {
  const date = toDate(value)
  if (!date) return ''

  return new Intl.DateTimeFormat(`${context.locale}-u-ca-${calendarId(context.calendar)}-nu-latn`, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}
