<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { TEMPLATE_STATUSES } from '@/modules/template'
import type { useTemplateDetail } from '../composables/useTemplateDetail'

const props = defineProps<{ detail: ReturnType<typeof useTemplateDetail> }>()

const { t } = useI18n()
const errorText = useErrorMessage()

const current = props.detail.template.value!
const form = reactive({
  name: current.name,
  description: current.description ?? '',
  status: current.status ?? 'draft',
})
const saved = ref(false)

const submit = async () => {
  saved.value = false
  const result = await props.detail.update.run({
    name: form.name,
    description: form.description || undefined,
    status: form.status,
  })
  saved.value = result.ok
}
</script>

<template>
  <form @submit.prevent="submit">
    <h2>{{ t('template.edit.details_title') }}</h2>
    <label>
      {{ t('template.create.name') }}
      <input v-model="form.name" name="name" required />
    </label>
    <label>
      {{ t('template.create.description') }}
      <textarea v-model="form.description" name="description" />
    </label>
    <label>
      {{ t('template.create.status') }}
      <select v-model="form.status" name="status">
        <option v-for="status in TEMPLATE_STATUSES" :key="status" :value="status">
          {{ t(`template.status.${status}`) }}
        </option>
      </select>
    </label>

    <p v-if="detail.update.error.value" role="alert">{{ errorText(detail.update.error.value) }}</p>
    <p v-if="saved" role="status">{{ t('message.update_success') }}</p>
    <button type="submit" :disabled="detail.update.loading.value">{{ t('button.update') }}</button>
  </form>
</template>
