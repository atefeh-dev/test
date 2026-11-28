<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import type { DocumentWizard } from '../composables/useDocumentWizard'
import type { DocumentFormValues } from '../types'
import DocumentFields from './DocumentFields.vue'

const props = defineProps<{ wizard: DocumentWizard }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const { updateDetails, advance, completed } = props.wizard

const document = props.wizard.detail.value!.document
const values = reactive<DocumentFormValues>({
  title: document.title,
  file_name: document.file_name ?? '',
  description: document.description ?? '',
  status: document.status ?? 'draft',
})

const update = (patch: Partial<DocumentFormValues>) => Object.assign(values, patch)

const submit = async () => {
  if (!completed.value) {
    const saved = await updateDetails.run({
      title: values.title,
      file_name: values.file_name,
      description: values.description || undefined,
      status: values.status,
    })

    if (!saved.ok) return
  }

  await advance.run('template')
}
</script>

<template>
  <form @submit.prevent="submit">
    <h2>{{ t('document.show.selected_template') }}</h2>
    <p>{{ wizard.detail.value?.template.name }}</p>
    <small>{{ t('document.form.template_change_locked') }}</small>

    <DocumentFields :model-value="values" :disabled="completed" @change="update" />

    <p v-if="updateDetails.error.value" role="alert">{{ errorText(updateDetails.error.value) }}</p>
    <p v-if="advance.error.value" role="alert">{{ errorText(advance.error.value) }}</p>
    <button type="submit" :disabled="updateDetails.loading.value || advance.loading.value">
      {{ t('document.form.next') }}
    </button>
  </form>
</template>
