import type { Router } from 'vue-router'
import { AuthRoute } from './names'
import { REDIRECT_QUERY } from './redirect'
import { useAuthStore } from './store'

export function endSession(router: Router, { remote = true }: { remote?: boolean } = {}) {
  useAuthStore().signOut({ remote })

  const current = router.currentRoute.value

  if (current.matched.some((record) => record.meta.requiresAuth)) {
    void router.push({ name: AuthRoute.Login, query: { [REDIRECT_QUERY]: current.fullPath } })
  }
}
