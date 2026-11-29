<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAction } from '@/core/composables/useAction'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { EXPORT_TYPES, exportApi, type TemplateExport } from '@/modules/template-export'
import { useWorkspaceStore } from '@/modules/workspace'

const props = defineProps<{ templateId: string; versionId: string; item: TemplateExport | null }>()
const emit = defineEmits<{ saved: []; cancel: [] }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const workspace = useWorkspaceStore()

const form = reactive({
  name: props.item?.name ?? '',
  filename: props.item?.filename ?? '',
  description: props.item?.description ?? '',
  type: props.item?.type ?? EXPORT_TYPES[0],
  is_active: props.item?.is_active ?? true,
})

const submit = useAction(async () => {
  const data = { ...form, description: form.description || undefined }
  const slug = workspace.selectedSlug!

  if (props.item)
    await exportApi.update(slug, props.templateId, props.versionId, props.item.id, data)
  else await exportApi.store(slug, props.templateId, props.versionId, data)

  emit('saved')
})
</script>

<template>
  <form @submit.prevent="submit.run()">
    <h3>{{ item ? t('template_export.form.edit_title') : t('template_export.form.new_title') }}</h3>
    <label>
      {{ t('template_export.form.name') }}
      <input v-model="form.name" name="name" required />
    </label>
    <label>
      {{ t('template_export.form.filename') }}
      <input
        v-model="form.filename"
        name="filename"
        dir="ltr"
        :placeholder="t('template_export.form.filename_placeholder')"
        required
      />
    </label>
    <label>
      {{ t('template_export.form.description') }}
      <textarea v-model="form.description" name="description" />
    </label>
    <label>
      {{ t('template_export.form.type') }}
      <select v-model="form.type" name="type" :disabled="item !== null">
        <option v-for="type in EXPORT_TYPES" :key="type" :value="type">
          {{ t(`template_export.form.types.${type}`) }}
        </option>
      </select>
    </label>
    <label>
      <input v-model="form.is_active" type="checkbox" name="is_active" />
      {{ t('template_export.form.is_active') }}
    </label>

    <p v-if="submit.error.value" role="alert">{{ errorText(submit.error.value) }}</p>
    <button type="submit" :disabled="submit.loading.value">
      {{ t('template_export.form.save') }}
    </button>
    <button type="button" @click="emit('cancel')">{{ t('button.cancel') }}</button>
  </form>
</template>
