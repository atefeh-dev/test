import { useAction } from '@/core/composables/useAction'
import { authApi } from '../api'
import { authConfig } from '../config'
import { needsProfileAfterGoogle, useLoginOutcome } from './useLoginOutcome'

export function useGoogleLogin() {
  const handleOutcome = useLoginOutcome(needsProfileAfterGoogle)

  const start = useAction(async () => {
    const { url } = await authApi.googleRedirect()
    window.location.assign(url)
  })

  const complete = useAction(async (token: string) => {
    await handleOutcome(await authApi.googleComplete(token))
  })

  return { enabled: authConfig.get().googleLogin, start, complete }
}
