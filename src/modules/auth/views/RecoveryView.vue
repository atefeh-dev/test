<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAction } from '@/core/composables/useAction'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { authApi } from '../api'
import CodeVerification from '../components/CodeVerification.vue'
import { AuthRoute } from '../names'

const { t } = useI18n()
const errorText = useErrorMessage()
const router = useRouter()

const resetToken = ref<string | null>(null)
const form = reactive({ password: '', password_confirmation: '' })

const reset = useAction(async () => {
  if (!resetToken.value) return
  await authApi.resetPassword({ ...form, token: resetToken.value })
  await router.push({ name: AuthRoute.Login })
})
</script>

<template>
  <template v-if="!resetToken">
    <h1>{{ t('auth.recovery.verify_title') }}</h1>
    <p>{{ t('auth.recovery.verify_desc') }}</p>
    <CodeVerification action="recovery" @verified="resetToken = $event.token" />
  </template>

  <template v-else>
    <h1>{{ t('auth.recovery.title') }}</h1>
    <form @submit.prevent="reset.run()">
      <label>
        {{ t('auth.recovery.new_password') }}
        <input
          v-model="form.password"
          name="password"
          type="password"
          autocomplete="new-password"
          minlength="8"
          required
        />
      </label>
      <label>
        {{ t('auth.recovery.confirm_new_password') }}
        <input
          v-model="form.password_confirmation"
          name="password_confirmation"
          type="password"
          autocomplete="new-password"
          minlength="8"
          required
        />
      </label>
      <p v-if="reset.error.value" role="alert">{{ errorText(reset.error.value) }}</p>
      <button type="submit" :disabled="reset.loading.value">{{ t('auth.recovery.submit') }}</button>
    </form>
  </template>

  <p>
    {{ t('auth.recovery.remember_password') }}
    <RouterLink :to="{ name: AuthRoute.Login }">{{ t('auth.recovery.sign_in') }}</RouterLink>
  </p>
</template>
