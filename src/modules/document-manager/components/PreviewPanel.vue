<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import type { DocumentWizard } from '../composables/useDocumentWizard'
import { useExportPreviews } from '../composables/useExportPreviews'

const props = defineProps<{ wizard: DocumentWizard }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const { advance, completed } = props.wizard
const previews = useExportPreviews(props.wizard.documentId)
const {
  exports,
  selected,
  current,
  sections,
  isPdfTemplate,
  pdf,
  isFirst,
  isLast,
  contentOf,
  edit,
  select,
  load,
  loadPdf,
  save,
} = previews

const text = (event: Event) => (event.target as HTMLTextAreaElement).value

const previous = () => {
  if (isFirst.value) props.wizard.back()
  else select(selected.value - 1)
}

const next = async () => {
  if (!isLast.value) {
    select(selected.value + 1)
    return
  }

  if (!completed.value) {
    const saved = await save.run()
    if (!saved.ok) return
  }

  await advance.run('preview')
}
</script>

<template>
  <section>
    <h2>{{ t('document.show.tabs.preview.page_title') }}</h2>
    <p>{{ t('document.show.tabs.preview.page_desc') }}</p>

    <p v-if="load.error.value" role="alert">{{ errorText(load.error.value) }}</p>
    <p v-else-if="load.loading.value">{{ t('table.loading') }}</p>
    <p v-else-if="exports.length === 0">{{ t('document.show.tabs.preview.no_exports') }}</p>

    <template v-if="current">
      <nav>
        <button
          v-for="(entry, index) in exports"
          :key="entry.id"
          type="button"
          :aria-current="index === selected"
          @click="select(index)"
        >
          {{ entry.final_filename || entry.filename || entry.name }}
        </button>
      </nav>

      <template v-if="sections.length > 0">
        <p>{{ t('document.show.tabs.preview.edit_warning') }}</p>
        <label v-for="(_, index) in sections" :key="`${current.id}-${index}`">
          {{ t('document.show.tabs.preview.section', { number: index + 1 }) }}
          <textarea
            :value="contentOf(index)"
            :disabled="completed"
            :name="`section-${index}`"
            @input="edit(index, text($event))"
          />
        </label>
      </template>

      <template v-else-if="isPdfTemplate">
        <p v-if="loadPdf.loading.value">{{ t('document.show.tabs.preview.rendering') }}</p>
        <p v-else-if="loadPdf.error.value" role="alert">
          {{ t('document.show.tabs.preview.render_error') }}
        </p>
        <iframe
          v-else-if="pdf"
          :src="`data:${pdf.mime_type};base64,${pdf.file_base64}`"
          :title="pdf.filename"
        />
      </template>

      <p v-else>{{ t('document.show.tabs.preview.unsupported_export_type') }}</p>
    </template>

    <p v-if="save.error.value" role="alert">{{ errorText(save.error.value) }}</p>
    <p v-if="advance.error.value" role="alert">{{ errorText(advance.error.value) }}</p>

    <button type="button" @click="previous">{{ t('button.back') }}</button>
    <button
      type="button"
      :disabled="save.loading.value || advance.loading.value || load.loading.value"
      @click="next"
    >
      {{ t('document.form.next') }}
    </button>
  </section>
</template>
