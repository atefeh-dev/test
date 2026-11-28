<script setup lang="ts">
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { useGoogleLogin } from '../composables/useGoogleLogin'
import { AuthRoute } from '../names'

const { t } = useI18n()
const errorText = useErrorMessage()
const route = useRoute()
const { complete } = useGoogleLogin()

const missingToken = typeof route.query.token !== 'string' || !route.query.token

onMounted(() => {
  if (!missingToken) void complete.run(route.query.token as string)
})
</script>

<template>
  <h1>{{ t('auth.callback.title') }}</h1>
  <p v-if="missingToken" role="alert">{{ t('auth.callback.no_token') }}</p>
  <p v-else-if="complete.error.value" role="alert">{{ errorText(complete.error.value) }}</p>
  <p v-else>{{ t('auth.callback.loading') }}</p>

  <RouterLink v-if="missingToken || complete.error.value" :to="{ name: AuthRoute.Login }">
    {{ t('auth.callback.back_to_login') }}
  </RouterLink>
</template>
