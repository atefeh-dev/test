<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { toLatinDigits } from '@/ui'
import { useCodeVerification } from '../composables/useCodeVerification'
import { identifierLabelKey } from '../config'
import type { CodeAction } from '../types'

const props = defineProps<{ action: CodeAction }>()
const emit = defineEmits<{ verified: [payload: { token: string; identifier: string }] }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const { step, identifier, loading, error, requestCode, verifyCode, changeContact } =
  useCodeVerification(props.action)

const contact = ref('')
const code = ref('')

const onRequest = () => requestCode(toLatinDigits(contact.value.trim()))

const onVerify = async () => {
  const token = await verifyCode(toLatinDigits(code.value.trim()))
  if (token) emit('verified', { token, identifier: identifier.value })
}

const onChangeContact = () => {
  code.value = ''
  changeContact()
}
</script>

<template>
  <form v-if="step === 'request'" @submit.prevent="onRequest">
    <label>
      {{ t(identifierLabelKey()) }}
      <input v-model="contact" name="identifier" autocomplete="username" required />
    </label>
    <p v-if="error" role="alert">{{ errorText(error) }}</p>
    <button type="submit" :disabled="loading">{{ t('button.continue') }}</button>
  </form>

  <form v-else @submit.prevent="onVerify">
    <p>{{ t('auth.verify_code.desc', { contact: identifier }) }}</p>
    <label>
      {{ t('auth.verify_code.code') }}
      <input
        v-model="code"
        name="code"
        inputmode="numeric"
        autocomplete="one-time-code"
        maxlength="4"
        required
      />
    </label>
    <p v-if="error" role="alert">{{ errorText(error) }}</p>
    <button type="submit" :disabled="loading">{{ t('button.continue') }}</button>
    <button type="button" @click="onChangeContact">
      {{ t('auth.verify_code.change_contact') }}
    </button>
  </form>
</template>
