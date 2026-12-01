import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { isCalendar, type Calendar } from '@/ui'
import { directionOf, isLocale, type Locale } from '../i18n/locale'
import { isTheme, type Theme } from './types'

const STORAGE_KEY = 'app.settings'

export interface SettingsDefaults {
  locale: Locale
  calendar: Calendar
  theme: Theme
}

let defaults: SettingsDefaults = { locale: 'en', calendar: 'gregorian', theme: 'light' }

export const configureSettings = (next: SettingsDefaults) => {
  defaults = next
}

interface StoredSettings {
  locale?: unknown
  theme?: unknown
  calendar?: unknown
  sidebarCollapsed?: unknown
}

const readStored = (): StoredSettings => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as StoredSettings
  } catch {
    return {}
  }
}

export const useSettingsStore = defineStore('settings', () => {
  const stored = readStored()

  const locale = ref<Locale>(isLocale(stored.locale) ? stored.locale : defaults.locale)
  const theme = ref<Theme>(isTheme(stored.theme) ? stored.theme : defaults.theme)
  const calendar = ref<Calendar>(isCalendar(stored.calendar) ? stored.calendar : defaults.calendar)
  const sidebarCollapsed = ref(stored.sidebarCollapsed === true)
  const direction = computed(() => directionOf(locale.value))

  watch([locale, theme, calendar, sidebarCollapsed], () => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          locale: locale.value,
          theme: theme.value,
          calendar: calendar.value,
          sidebarCollapsed: sidebarCollapsed.value,
        }),
      )
    } catch {
      // storage unavailable (private mode / quota): settings stay in memory
    }
  })

  return { locale, theme, calendar, sidebarCollapsed, direction }
})
