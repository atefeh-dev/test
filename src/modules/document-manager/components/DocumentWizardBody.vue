<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useFormat } from '@/core/composables/useFormat'
import { DOCUMENT_STEPS, type DocumentStep } from '@/modules/document'
import { useFormFill } from '@/modules/form'
import type { DocumentWizard } from '../composables/useDocumentWizard'
import DocumentDetailsStep from './DocumentDetailsStep.vue'
import DocumentPanel from './DocumentPanel.vue'
import FormStepPanel from './FormStepPanel.vue'
import PreviewPanel from './PreviewPanel.vue'
import ReviewPanel from './ReviewPanel.vue'

const props = defineProps<{ wizard: DocumentWizard }>()

const { t } = useI18n()
const format = useFormat()
const { detail, step, completed, enabled, go } = props.wizard

const form = detail.value!.form
const fill = useFormFill(() => form.schema, form.data)

const TAB_KEYS: Record<DocumentStep, string> = {
  template: 'details',
  form: 'input_forms',
  review: 'review',
  preview: 'preview',
  document: 'document',
}
</script>

<template>
  <header v-if="detail">
    <h1>{{ detail.document.title }}</h1>
    <dl>
      <dt>{{ t('document.show.status_label') }}</dt>
      <dd>{{ completed ? t('document.status.completed') : t('document.status.draft') }}</dd>
      <dt>{{ t('document.show.last_edit') }}</dt>
      <dd>{{ format.longDate(detail.document.updated_at) }}</dd>
      <dt>{{ t('document.show.author_label') }}</dt>
      <dd>{{ detail.document.creator?.full_name ?? '-' }}</dd>
      <dt>{{ t('document.show.selected_template') }}</dt>
      <dd>{{ detail.template.name }}</dd>
    </dl>
  </header>

  <nav>
    <button
      v-for="target in DOCUMENT_STEPS"
      :key="target"
      type="button"
      :aria-current="step === target"
      :disabled="!enabled(target)"
      @click="go(target)"
    >
      {{ t(`document.show.tabs.${TAB_KEYS[target]}.title`) }}
    </button>
  </nav>

  <DocumentDetailsStep v-if="step === 'template'" :wizard="wizard" />
  <FormStepPanel v-else-if="step === 'form'" :wizard="wizard" :fill="fill" />
  <ReviewPanel v-else-if="step === 'review'" :wizard="wizard" :fill="fill" />
  <PreviewPanel v-else-if="step === 'preview'" :wizard="wizard" />
  <DocumentPanel v-else :wizard="wizard" />
</template>
