<script setup lang="ts">
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useAction } from '@/core/composables/useAction'
import { ApiError } from '@/core/api'
import { authApi } from '../api'
import { AuthRoute } from '../names'
import { useAuthStore } from '../store'

const { t } = useI18n()
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const verify = useAction(async () => {
  const token = route.query.token
  if (typeof token !== 'string' || !token) {
    throw new ApiError(t('auth.invitation.token_required'), 'http')
  }

  const invitation = await authApi.verifyInvitation(token).catch(() => {
    throw new ApiError(t('auth.invitation.invalid_token'), 'http')
  })

  auth.startProfileCompletion({
    token: invitation.token,
    contact: invitation.email ?? invitation.phone ?? '',
    firstName: invitation.first_name,
    lastName: invitation.last_name,
    invitation: true,
  })
  await router.push({ name: AuthRoute.CompleteProfile })
})

onMounted(() => void verify.run())
</script>

<template>
  <h1>{{ t('auth.invitation.title') }}</h1>
  <p v-if="verify.loading.value">{{ t('auth.invitation.desc') }}</p>
  <template v-else-if="verify.error.value">
    <p role="alert">{{ verify.error.value.message }}</p>
    <RouterLink :to="{ name: AuthRoute.Login }">{{ t('auth.callback.back_to_login') }}</RouterLink>
  </template>
</template>
