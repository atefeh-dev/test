<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { useContactChange, usePasswordChange, useProfileDetails } from '../composables/useProfile'
import { authConfig } from '../config'
import { useAuthStore } from '../store'

const { t } = useI18n()
const errorText = useErrorMessage()
const { user } = storeToRefs(useAuthStore())

const details = useProfileDetails()
const password = usePasswordChange()
const email = useContactChange('email')
const phone = useContactChange('phone')

const contacts = [
  { type: 'email', state: email },
  { type: 'phone', state: phone },
] as const
const enabledContacts = contacts.filter((contact) =>
  authConfig.get().identifiers.includes(contact.type),
)

const onAvatar = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file) void details.uploadAvatar.run(file)
}
</script>

<template>
  <h1>{{ t('auth.profile.personal_info.title') }}</h1>

  <form @submit.prevent="details.save.run()">
    <label>
      {{ t('label.first_name') }}
      <input v-model="details.form.first_name" name="first_name" required />
    </label>
    <label>
      {{ t('label.last_name') }}
      <input v-model="details.form.last_name" name="last_name" required />
    </label>
    <p v-if="details.save.error.value" role="alert">{{ errorText(details.save.error.value) }}</p>
    <button type="submit" :disabled="details.save.loading.value">{{ t('button.update') }}</button>
  </form>

  <input type="file" accept="image/*" @change="onAvatar" />
  <p v-if="details.uploadAvatar.error.value" role="alert">
    {{ errorText(details.uploadAvatar.error.value) }}
  </p>

  <section v-for="contact in enabledContacts" :key="contact.type">
    <h2>{{ t(`auth.profile.contact.${contact.type}_title`) }}</h2>
    <p>
      {{
        (contact.type === 'email' ? user?.email : user?.phone) || t('auth.profile.contact.not_set')
      }}
    </p>

    <form
      v-if="contact.state.step.value === 'request'"
      @submit.prevent="contact.state.request.run()"
    >
      <label>
        {{ t('auth.profile.contact.value_label') }}
        <input v-model="contact.state.value.value" :name="contact.type" required />
      </label>
      <p v-if="contact.state.request.error.value" role="alert">
        {{ errorText(contact.state.request.error.value) }}
      </p>
      <button type="submit" :disabled="contact.state.request.loading.value">
        {{ t('button.change') }}
      </button>
    </form>

    <form v-else @submit.prevent="contact.state.verify.run()">
      <p>{{ t('auth.profile.contact.code_desc', { value: contact.state.value.value }) }}</p>
      <label>
        {{ t('auth.profile.contact.code_label') }}
        <input
          v-model="contact.state.code.value"
          name="code"
          inputmode="numeric"
          autocomplete="one-time-code"
          required
        />
      </label>
      <p v-if="contact.state.verify.error.value" role="alert">
        {{ errorText(contact.state.verify.error.value) }}
      </p>
      <button type="submit" :disabled="contact.state.verify.loading.value">
        {{ t('button.continue') }}
      </button>
    </form>
  </section>

  <h2>{{ t('auth.profile.password.title') }}</h2>
  <form @submit.prevent="password.submit.run()">
    <label>
      {{ t('label.password.current') }}
      <input
        v-model="password.form.current_password"
        name="current_password"
        type="password"
        autocomplete="current-password"
        required
      />
    </label>
    <label>
      {{ t('label.password.new') }}
      <input
        v-model="password.form.password"
        name="password"
        type="password"
        autocomplete="new-password"
        minlength="8"
        required
      />
    </label>
    <label>
      {{ t('label.password.new_confirm') }}
      <input
        v-model="password.form.password_confirmation"
        name="password_confirmation"
        type="password"
        autocomplete="new-password"
        required
      />
    </label>
    <p v-if="password.submit.error.value" role="alert">
      {{ errorText(password.submit.error.value) }}
    </p>
    <button type="submit" :disabled="password.submit.loading.value">
      {{ t('auth.profile.change_password') }}
    </button>
  </form>
</template>
