import { computed, ref } from 'vue'
import { useAction } from '@/core/composables/useAction'
import { authApi } from '../api'
import type { CodeAction } from '../types'

export type VerificationStep = 'request' | 'verify'

export function useCodeVerification(action: CodeAction) {
  const step = ref<VerificationStep>('request')
  const identifier = ref('')
  const requestToken = ref('')

  const request = useAction(authApi.requestCode)
  const verify = useAction(authApi.verifyCode)

  const loading = computed(() => request.loading.value || verify.loading.value)
  const error = computed(() => request.error.value ?? verify.error.value)

  async function requestCode(contact: string) {
    verify.reset()
    const result = await request.run({ identifier: contact, action })
    if (!result.ok) return

    identifier.value = contact
    requestToken.value = result.data.token
    step.value = 'verify'
  }

  async function verifyCode(code: string): Promise<string | null> {
    const result = await verify.run({ token: requestToken.value, code })
    return result.ok ? result.data.token : null
  }

  function changeContact() {
    request.reset()
    verify.reset()
    requestToken.value = ''
    step.value = 'request'
  }

  return { step, identifier, loading, error, requestCode, verifyCode, changeContact }
}
