<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { toLatinDigits } from '@/ui'
import { useGoogleLogin } from '../composables/useGoogleLogin'
import { useLogin } from '../composables/useLogin'
import { identifierLabelKey } from '../config'
import { AuthRoute } from '../names'

const { t } = useI18n()
const errorText = useErrorMessage()
const login = useLogin()
const google = useGoogleLogin()

const form = reactive({ identifier: '', password: '' })

const submit = () =>
  login.run({ identifier: toLatinDigits(form.identifier.trim()), password: form.password })
</script>

<template>
  <h1>{{ t('auth.login.title') }}</h1>

  <button
    v-if="google.enabled"
    type="button"
    :disabled="google.start.loading.value"
    @click="google.start.run()"
  >
    {{ t('auth.social.google') }}
  </button>
  <p v-if="google.start.error.value" role="alert">{{ errorText(google.start.error.value) }}</p>

  <form @submit.prevent="submit">
    <label>
      {{ t(identifierLabelKey()) }}
      <input v-model="form.identifier" name="identifier" autocomplete="username" required />
    </label>
    <label>
      {{ t('label.password.label') }}
      <input
        v-model="form.password"
        name="password"
        type="password"
        autocomplete="current-password"
        required
      />
    </label>
    <p v-if="login.error.value" role="alert">{{ errorText(login.error.value) }}</p>
    <button type="submit" :disabled="login.loading.value">{{ t('button.continue') }}</button>
  </form>

  <p>
    {{ t('auth.login.no_account') }}
    <RouterLink :to="{ name: AuthRoute.Register }">{{ t('auth.login.sign_up') }}</RouterLink>
  </p>
  <p>
    {{ t('auth.login.forgot_password') }}
    <RouterLink :to="{ name: AuthRoute.Recovery }">{{ t('auth.login.reset') }}</RouterLink>
  </p>
</template>
