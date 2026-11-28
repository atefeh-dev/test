<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave } from 'vue-router'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { FormSchemaEditor, useSchemaEditor } from '@/modules/form-editor'
import type { useTemplateDetail } from '../composables/useTemplateDetail'

const props = defineProps<{ detail: ReturnType<typeof useTemplateDetail> }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const editor = useSchemaEditor(props.detail.template.value?.form_schema)
const invalid = ref(false)
const saved = ref(false)

const save = async () => {
  saved.value = false
  invalid.value = editor.issues.value.length > 0

  if (invalid.value) return

  const result = await props.detail.saveSchema.run(editor.getSchema())

  if (result.ok) {
    editor.markSaved()
    saved.value = true
  }
}

onBeforeRouteLeave(() => !editor.dirty.value || window.confirm(t('template.unsaved_confirm')))
</script>

<template>
  <section>
    <FormSchemaEditor :editor="editor" />

    <p v-if="invalid" role="alert">{{ t('template.form_schema.save.error.invalid_schema') }}</p>
    <p v-if="detail.saveSchema.error.value" role="alert">
      {{ errorText(detail.saveSchema.error.value) }}
    </p>
    <p v-if="saved" role="status">{{ t('template.form_schema.save.success') }}</p>

    <button
      type="button"
      :disabled="detail.saveSchema.loading.value || !editor.dirty.value"
      @click="save"
    >
      {{ t('template.form_schema.save.button') }}
    </button>
  </section>
</template>
