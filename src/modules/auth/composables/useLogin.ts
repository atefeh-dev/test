import { useAction } from '@/core/composables/useAction'
import { authApi } from '../api'
import type { LoginData } from '../types'
import { needsProfileAfterLogin, useLoginOutcome } from './useLoginOutcome'

export function useLogin() {
  const handleOutcome = useLoginOutcome(needsProfileAfterLogin)

  return useAction(async (credentials: LoginData) => {
    await handleOutcome(await authApi.login(credentials))
  })
}
