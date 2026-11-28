import type { Router } from 'vue-router'
import { AppRoute } from '@/core/router/names'
import { AuthRoute } from './names'
import { REDIRECT_QUERY } from './redirect'
import { useAuthStore } from './store'

export function installAuthGuards(router: Router) {
  router.beforeEach((to) => {
    const auth = useAuthStore()

    if (to.meta.guestOnly && auth.isAuthenticated) return { name: AppRoute.Home }

    if (to.matched.some((record) => record.meta.requiresAuth) && !auth.isAuthenticated) {
      return { name: AuthRoute.Login, query: { [REDIRECT_QUERY]: to.fullPath } }
    }

    return true
  })

  router.beforeResolve((to) => {
    const auth = useAuthStore()

    if (to.matched.some((record) => record.meta.requiresMaster) && !auth.isMaster) {
      return { name: AppRoute.Home }
    }

    return true
  })
}
