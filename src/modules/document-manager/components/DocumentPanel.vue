<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import type { DocumentWizard } from '../composables/useDocumentWizard'
import { useDocumentFiles } from '../composables/useDocumentFiles'
import { documentSections } from '../sections'

const props = defineProps<{ wizard: DocumentWizard }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const { document, downloading, load, download } = useDocumentFiles(props.wizard.documentId)
const sections = documentSections.entries
</script>

<template>
  <section>
    <h2>{{ t('document.show.tabs.document.page_title') }}</h2>
    <p>{{ t('document.show.tabs.document.page_desc') }}</p>

    <h3>{{ t('document.show.tabs.document.export_section.title') }}</h3>
    <p v-if="load.error.value" role="alert">{{ errorText(load.error.value) }}</p>
    <p v-else-if="document && !document.exports?.length">
      {{ t('document.show.tabs.document.no_exports') }}
    </p>

    <ul v-if="document?.exports?.length">
      <li v-for="entry in document.exports" :key="entry.id">
        {{ entry.template_export?.name ?? entry.template_export?.filename ?? entry.id }}
        <button
          type="button"
          :disabled="downloading !== null"
          @click="download.run(entry.template_export_id ?? entry.template_export?.id ?? entry.id)"
        >
          {{ downloading ? t('document.exports.downloading') : t('document.exports.download') }}
        </button>
      </li>
    </ul>
    <p v-if="download.error.value" role="alert">{{ errorText(download.error.value) }}</p>

    <component
      :is="section.component"
      v-for="section in sections"
      :key="section.id"
      :document-id="wizard.documentId"
      :instance-id="wizard.detail.value?.document.instance_id"
    />

    <button type="button" @click="wizard.back()">{{ t('button.back') }}</button>
  </section>
</template>
