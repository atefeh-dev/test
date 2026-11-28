import { computed, reactive, toRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ApiError } from '@/core/api'
import { useAction } from '@/core/composables/useAction'
import { useAutoSlug } from '@/core/composables/useAutoSlug'
import { AppRoute } from '@/core/router/names'
import { authApi } from '../api'
import { safeRedirect } from '../redirect'
import { useAuthStore } from '../store'

export function useCompleteProfile() {
  const auth = useAuthStore()
  const router = useRouter()
  const route = useRoute()

  const form = reactive({
    first_name: auth.pending?.firstName ?? '',
    last_name: auth.pending?.lastName ?? '',
    password: '',
    password_confirmation: '',
    workspace_name: '',
    workspace_slug: '',
  })

  const slug = toRef(form, 'workspace_slug')
  useAutoSlug(() => form.workspace_name, slug)

  const passwordsMatch = computed(() => form.password === form.password_confirmation)
  const isInvitation = computed(() => auth.pending?.invitation === true)

  const submit = useAction(async () => {
    if (!auth.pending) throw new ApiError('Missing profile token', 'unknown')

    const session = await authApi.completeProfile({ ...form, token: auth.pending.token })
    auth.signIn(session.token, session.user)
    await router.push(safeRedirect(route.query) ?? { name: AppRoute.Home })
  })

  return { form, passwordsMatch, isInvitation, submit }
}
