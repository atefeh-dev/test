import { createI18n } from 'vue-i18n'
import en from '../locales/en.json'
import fa from '../locales/fa.json'
import type { LocaleMessages } from '../module/types'
import type { Locale } from './locale'
import { LOCALES } from './locale'

export const createAppI18n = (locale: Locale) =>
  createI18n({ legacy: false, locale, fallbackLocale: 'en', messages: { en, fa } })

export type AppI18n = ReturnType<typeof createAppI18n>

export function mergeMessages(i18n: AppI18n, messages: LocaleMessages | undefined) {
  if (!messages) return

  for (const locale of LOCALES) {
    const localeMessages = messages[locale]
    if (localeMessages) i18n.global.mergeLocaleMessage(locale, localeMessages)
  }
}
