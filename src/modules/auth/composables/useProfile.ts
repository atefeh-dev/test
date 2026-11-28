import { reactive, ref } from 'vue'
import { useAction } from '@/core/composables/useAction'
import { authApi } from '../api'
import { useAuthStore } from '../store'
import type { ContactType } from '../types'

export function useProfileDetails() {
  const auth = useAuthStore()
  const form = reactive({
    first_name: auth.user?.first_name ?? '',
    last_name: auth.user?.last_name ?? '',
  })

  const save = useAction(async () => {
    auth.setUser(await authApi.updateProfile({ ...form }))
  })

  const uploadAvatar = useAction(async (file: File) => {
    auth.setUser(await authApi.updateAvatar(file))
  })

  return { form, save, uploadAvatar }
}

export function usePasswordChange() {
  const form = reactive({ current_password: '', password: '', password_confirmation: '' })

  const submit = useAction(async () => {
    await authApi.changePassword({ ...form })
    form.current_password = ''
    form.password = ''
    form.password_confirmation = ''
  })

  return { form, submit }
}

export function useContactChange(type: ContactType) {
  const auth = useAuthStore()
  const step = ref<'request' | 'verify'>('request')
  const value = ref(type === 'email' ? (auth.user?.email ?? '') : (auth.user?.phone ?? ''))
  const code = ref('')
  const token = ref('')

  const request = useAction(async () => {
    const response = await authApi.requestContactCode({ type, value: value.value })
    token.value = response.token
    step.value = 'verify'
  })

  const verify = useAction(async () => {
    auth.setUser(await authApi.verifyContactCode({ token: token.value, code: code.value }))
    code.value = ''
    token.value = ''
    step.value = 'request'
  })

  return { step, value, code, request, verify }
}
