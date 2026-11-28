<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { SLUG_PATTERN } from '@/core/utils/slug'
import { useCompleteProfile } from '../composables/useCompleteProfile'

const { t } = useI18n()
const errorText = useErrorMessage()
const { form, passwordsMatch, isInvitation, submit } = useCompleteProfile()
const slugPattern = SLUG_PATTERN.source
</script>

<template>
  <h1>
    {{
      isInvitation ? t('auth.complete_profile.invitation_title') : t('auth.complete_profile.title')
    }}
  </h1>
  <p>
    {{
      isInvitation
        ? t('auth.complete_profile.invitation_welcome')
        : t('auth.complete_profile.welcome')
    }}
  </p>

  <form @submit.prevent="passwordsMatch && submit.run()">
    <label>
      {{ t('label.first_name') }}
      <input v-model="form.first_name" name="first_name" autocomplete="given-name" required />
    </label>
    <label>
      {{ t('label.last_name') }}
      <input v-model="form.last_name" name="last_name" autocomplete="family-name" required />
    </label>
    <label>
      {{ t('label.password.label') }}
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
      {{ t('label.password.confirm') }}
      <input
        v-model="form.password_confirmation"
        name="password_confirmation"
        type="password"
        autocomplete="new-password"
        required
      />
    </label>
    <p v-if="!passwordsMatch" role="alert">{{ t('auth.errors.password_mismatch') }}</p>
    <label>
      {{ t('auth.complete_profile.workspace_name') }}
      <input v-model="form.workspace_name" name="workspace_name" required />
    </label>
    <label>
      {{ t('auth.complete_profile.workspace_slug') }}
      <input v-model="form.workspace_slug" name="workspace_slug" :pattern="slugPattern" required />
    </label>
    <small>{{ t('auth.complete_profile.workspace_slug_help') }}</small>
    <p v-if="submit.error.value" role="alert">{{ errorText(submit.error.value) }}</p>
    <button type="submit" :disabled="submit.loading.value">{{ t('button.continue') }}</button>
  </form>
</template>
