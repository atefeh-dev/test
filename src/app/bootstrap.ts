import { createPinia } from 'pinia'
import { createApp, watchEffect } from 'vue'
import { configureApi } from '@/core/api'
import { createAppI18n, mergeMessages } from '@/core/i18n'
import {
  buildRoutes,
  createIdentity,
  createNavigation,
  IDENTITY_KEY,
  NAVIGATION_KEY,
  PRODUCT_NAME_KEY,
  resolveModules,
  type ProductDefinition,
} from '@/core/module'
import { configureSettings, useSettingsStore } from '@/core/settings/store'
import { syncSettings } from '@/core/settings/sync'
import App from './App.vue'
import { createAppRouter } from './router'
import { shellModule } from './shell'

export async function bootstrap(product: ProductDefinition) {
  const devModules = import.meta.env.DEV ? [(await import('@/dev')).default] : []
  const modules = resolveModules([shellModule, ...devModules, ...product.modules])

  configureSettings(product.defaults)

  const app = createApp(App)
  const pinia = createPinia()
  const i18n = createAppI18n(product.defaults.locale)
  const router = createAppRouter(buildRoutes(modules))

  modules.forEach((module) => mergeMessages(i18n, module.locales))
  mergeMessages(i18n, product.locales)

  app.use(pinia).use(i18n)

  const settings = useSettingsStore()

  configureApi({ getLocale: () => settings.locale })
  syncSettings(i18n.global.locale)
  watchEffect(() => {
    document.title = product.name[settings.locale]
  })

  const context = { router, product: { id: product.id, defaults: product.defaults } }
  modules.forEach((module) => module.setup?.(context))

  app.provide(NAVIGATION_KEY, createNavigation(modules))
  app.provide(IDENTITY_KEY, createIdentity(modules))
  app.provide(PRODUCT_NAME_KEY, product.name)
  app.use(router)
  app.mount('#app')

  return { app, router }
}
