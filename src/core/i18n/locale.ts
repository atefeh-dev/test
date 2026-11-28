export const LOCALES = ['en', 'fa'] as const

export type Locale = (typeof LOCALES)[number]
export type Direction = 'ltr' | 'rtl'

export const isLocale = (value: unknown): value is Locale => LOCALES.includes(value as Locale)

export const directionOf = (locale: Locale): Direction => (locale === 'fa' ? 'rtl' : 'ltr')
