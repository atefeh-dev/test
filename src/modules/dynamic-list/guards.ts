import type { Router } from 'vue-router'
import { useAuthStore } from '@/modules/auth'
import { useDynamicListStore } from './store'

export function installDynamicListGuard(router: Router) {
  router.beforeEach(async (to) => {
    if (!useAuthStore().isAuthenticated || !to.matched.some((record) => record.meta.requiresAuth)) {
      return true
    }

    await useDynamicListStore()
      .ensure()
      .catch(() => undefined)

    return true
  })
}
