import { createPinia, setActivePinia } from 'pinia'
import { createApp, defineComponent, h } from 'vue'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter, type RouteRecordRaw } from 'vue-router'

export const createTestRouter = (routes: RouteRecordRaw[] = []) =>
  createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:pathMatch(.*)*', component: { render: () => null } }, ...routes],
  })

export function withSetup<T>(composable: () => T, routes: RouteRecordRaw[] = []) {
  const pinia = createPinia()
  const router = createTestRouter(routes)
  let result!: T

  const app = createApp(
    defineComponent({
      setup() {
        result = composable()
        return () => h('div')
      },
    }),
  )

  setActivePinia(pinia)
  app
    .use(pinia)
    .use(router)
    .use(createI18n({ legacy: false, locale: 'en', messages: { en: {} } }))
  app.mount(document.createElement('div'))

  return { result, router, app }
}
