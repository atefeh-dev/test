import { watchEffect } from 'vue'
import { useSettingsStore } from './store'

export function syncSettings(i18nLocale: { value: string }) {
  const settings = useSettingsStore()

  watchEffect(() => {
    const root = document.documentElement

    root.lang = settings.locale
    root.dir = settings.direction
    root.dataset.theme = settings.theme
    i18nLocale.value = settings.locale
  })
}
