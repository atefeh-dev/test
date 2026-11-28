<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { DOCUMENT_STATUSES } from '@/modules/document'
import { documentConfig } from '../config'
import type { DocumentFormValues } from '../types'

defineProps<{ modelValue: DocumentFormValues; disabled?: boolean }>()
const emit = defineEmits<{ change: [patch: Partial<DocumentFormValues>] }>()

const { t } = useI18n()
const prefix = documentConfig.get().fileNamePrefix

const set = (patch: Partial<DocumentFormValues>) => emit('change', patch)
const text = (event: Event) => (event.target as HTMLInputElement).value
</script>

<template>
  <label>
    {{ t('document.form.title') }}
    <input
      name="title"
      required
      :value="modelValue.title"
      :placeholder="t('document.form.title_placeholder')"
      :disabled="disabled"
      @input="set({ title: text($event) })"
    />
  </label>
  <label>
    {{ t('document.form.file_name') }}
    <span v-if="prefix" dir="ltr">{{ prefix }}</span>
    <input
      name="file_name"
      dir="ltr"
      required
      :value="modelValue.file_name"
      :placeholder="t('document.form.file_name_placeholder')"
      :disabled="disabled"
      @input="set({ file_name: text($event) })"
    />
  </label>
  <label>
    {{ t('document.form.description') }}
    <textarea
      name="description"
      :value="modelValue.description"
      :placeholder="t('document.form.description_placeholder')"
      :disabled="disabled"
      @input="set({ description: text($event) })"
    />
  </label>
  <label>
    {{ t('document.form.status') }}
    <select
      name="status"
      :value="modelValue.status"
      :disabled="disabled"
      @change="set({ status: text($event) as DocumentFormValues['status'] })"
    >
      <option v-for="status in DOCUMENT_STATUSES" :key="status" :value="status">
        {{ t(`document.status.${status}`) }}
      </option>
    </select>
  </label>
</template>
