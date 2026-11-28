export const CALENDARS = ['gregorian', 'jalali'] as const

export type Calendar = (typeof CALENDARS)[number]

export const isCalendar = (value: unknown): value is Calendar =>
  CALENDARS.includes(value as Calendar)
