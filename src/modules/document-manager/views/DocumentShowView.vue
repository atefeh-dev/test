<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import DocumentWizardBody from '../components/DocumentWizardBody.vue'
import { useDocumentWizard } from '../composables/useDocumentWizard'

const { t } = useI18n()
const errorText = useErrorMessage()
const wizard = useDocumentWizard(String(useRoute().params.id))
</script>

<template>
  <p v-if="wizard.load.error.value" role="alert">{{ errorText(wizard.load.error.value) }}</p>
  <p v-else-if="!wizard.detail.value">{{ t('table.loading') }}</p>
  <DocumentWizardBody v-else :wizard="wizard" />
</template>
