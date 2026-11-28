import type { Router } from 'vue-router'
import { toApiError } from '@/core/api'
import { AppRoute } from '@/core/router/names'
import { AuthRoute, REDIRECT_QUERY, useAuthStore } from '@/modules/auth'
import { WorkspaceRoute } from './names'
import { useWorkspaceStore } from './store'

export function installWorkspaceGuard(router: Router) {
  router.beforeEach(async (to) => {
    const auth = useAuthStore()
    const workspace = useWorkspaceStore()

    if (!auth.isAuthenticated || !to.matched.some((record) => record.meta.requiresAuth)) {
      return true
    }

    const slug = typeof to.params.workspace === 'string' ? to.params.workspace : undefined
    const needsLoad = !workspace.loaded || (slug !== undefined && slug !== workspace.selectedSlug)

    if (needsLoad) {
      try {
        await workspace.load(slug)
      } catch (error) {
        if (toApiError(error).status === 401 || !auth.isAuthenticated) {
          auth.signOut({ remote: false })
          return { name: AuthRoute.Login, query: { [REDIRECT_QUERY]: to.fullPath } }
        }
        return slug ? { name: AppRoute.Home } : true
      }
    }

    if (to.name === AppRoute.Home && workspace.selectedSlug) {
      return { name: WorkspaceRoute.Dashboard, params: { workspace: workspace.selectedSlug } }
    }

    return true
  })
}
