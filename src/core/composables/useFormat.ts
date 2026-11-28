import { computed } from 'vue'
import { formatDate, formatLongDate, formatNumber, type DateInput } from '@/ui'
import { useSettingsStore } from '../settings/store'

export function useFormat() {
  const settings = useSettingsStore()
  const context = computed(() => ({ locale: settings.locale, calendar: settings.calendar }))

  return {
    date: (value: DateInput) => formatDate(value, context.value),
    longDate: (value: DateInput) => formatLongDate(value, context.value),
    number: (value: number) => formatNumber(value, settings.locale),
  }
}
