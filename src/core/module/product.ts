import { computed, inject, type ComputedRef, type InjectionKey } from 'vue'
import type { Locale } from '../i18n/locale'
import { useSettingsStore } from '../settings/store'

export const PRODUCT_NAME_KEY: InjectionKey<Record<Locale, string>> = Symbol('product-name')

/** The product's name in the current language, for the shell to show. */
export function useProductName(): ComputedRef<string> {
  const names = inject(PRODUCT_NAME_KEY)

  if (!names) throw new Error('Product name is not installed')

  const settings = useSettingsStore()

  return computed(() => names[settings.locale])
}
