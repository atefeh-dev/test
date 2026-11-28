import { useRoute, useRouter } from 'vue-router'
import { ApiError } from '@/core/api'
import { AppRoute } from '@/core/router/names'
import { AuthRoute } from '../names'
import { safeRedirect } from '../redirect'
import { useAuthStore } from '../store'
import type { LoginResponse } from '../types'

export const needsProfileAfterLogin = (response: LoginResponse) =>
  response.status === 'pending_profile' || response.needs_profile_completion === true

export const needsProfileAfterGoogle = (response: LoginResponse) =>
  response.status === 'pending_profile' || !response.user?.profile_completed_at

export function useLoginOutcome(needsProfile: (response: LoginResponse) => boolean) {
  const auth = useAuthStore()
  const router = useRouter()
  const route = useRoute()

  return async (response: LoginResponse) => {
    if (needsProfile(response)) {
      if (!response.token) throw new ApiError('Missing profile token', 'unknown')

      auth.startProfileCompletion({
        token: response.token,
        contact: response.user?.email ?? response.user?.phone ?? '',
      })
      await router.push({ name: AuthRoute.CompleteProfile })
      return
    }

    if (response.token && response.user) {
      auth.signIn(response.token, response.user)
      await router.push(safeRedirect(route.query) ?? { name: AppRoute.Home })
      return
    }

    throw new ApiError('Unexpected login response', 'unknown')
  }
}
