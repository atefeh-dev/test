import { describe, expect, it } from 'vitest'
import { formatDate, formatLongDate } from './date'
import { formatNumber, toLatinDigits, toPersianDigits } from './number'

const nowruz = new Date('2024-03-20T12:00:00Z')

describe('formatDate', () => {
  it('formats Jalali and Gregorian dates with latin digits', () => {
    expect(formatDate(nowruz, { locale: 'fa', calendar: 'jalali' })).toBe('1403/01/01')
    expect(formatDate(nowruz, { locale: 'en', calendar: 'gregorian' })).toBe('2024/03/20')
  })

  it('returns an empty string for empty or invalid input', () => {
    const context = { locale: 'en', calendar: 'gregorian' } as const

    expect(formatDate(null, context)).toBe('')
    expect(formatDate('not a date', context)).toBe('')
  })

  it('formats long dates with localized month names', () => {
    expect(formatLongDate(nowruz, { locale: 'fa', calendar: 'jalali' })).toContain('فروردین')
    expect(formatLongDate(nowruz, { locale: 'en', calendar: 'gregorian' })).toBe('March 20, 2024')
  })
})

describe('digits', () => {
  it('converts between Persian, Arabic-Indic and latin digits', () => {
    expect(toPersianDigits('0912')).toBe('۰۹۱۲')
    expect(toLatinDigits('۰۹۱۲ ٣٤')).toBe('0912 34')
  })

  it('formats numbers by locale', () => {
    expect(formatNumber(1234, 'en')).toBe('1,234')
    expect(formatNumber(1234, 'fa')).toContain('۱')
  })
})
