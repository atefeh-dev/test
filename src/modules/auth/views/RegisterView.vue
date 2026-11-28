<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import CodeVerification from '../components/CodeVerification.vue'
import { AuthRoute } from '../names'
import { useAuthStore } from '../store'

const { t } = useI18n()
const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const onVerified = async ({ token, identifier }: { token: string; identifier: string }) => {
  auth.startProfileCompletion({ token, contact: identifier })
  await router.push({ name: AuthRoute.CompleteProfile, query: route.query })
}
</script>

<template>
  <h1>{{ t('auth.register.title') }}</h1>
  <p>{{ t('auth.register.desc') }}</p>

  <CodeVerification action="register" @verified="onVerified" />

  <p>
    {{ t('auth.register.has_account') }}
    <RouterLink :to="{ name: AuthRoute.Login }">{{ t('auth.register.sign_in') }}</RouterLink>
  </p>
</template>
