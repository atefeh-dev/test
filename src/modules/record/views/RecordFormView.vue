<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { DynamicListFieldInput } from '@/modules/dynamic-list'
import { useWorkspaceStore } from '@/modules/workspace'
import { useRecordForm } from '../composables/useRecordForm'
import { RecordRoute } from '../names'

const { t } = useI18n()
const errorText = useErrorMessage()
const workspace = useWorkspaceStore()
const { slug, fields, values, isEdit, ready, saved, init, submit } = useRecordForm()
</script>

<template>
  <h1>{{ isEdit ? t('record.edit') : t('record.new') }}</h1>

  <p v-if="init.error.value" role="alert">{{ errorText(init.error.value) }}</p>

  <form v-else-if="ready" @submit.prevent="submit.run()">
    <DynamicListFieldInput
      v-for="field in fields"
      :key="field.id"
      v-model="values[field.key]"
      :field="field"
    />

    <p v-if="submit.error.value" role="alert">{{ errorText(submit.error.value) }}</p>
    <p v-if="saved" role="status">{{ t('message.update_success') }}</p>

    <button type="submit" :disabled="submit.loading.value">
      {{ isEdit ? t('button.update') : t('button.create') }}
    </button>
    <RouterLink
      :to="{
        name: RecordRoute.Index,
        params: { workspace: workspace.selectedSlug ?? '', list: slug },
      }"
    >
      {{ t('button.cancel') }}
    </RouterLink>
  </form>
</template>
