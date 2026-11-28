<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { useWorkspaceStore } from '@/modules/workspace'
import DocumentFields from '../components/DocumentFields.vue'
import TemplatePicker from '../components/TemplatePicker.vue'
import { useCreateDocument } from '../composables/useCreateDocument'
import { DocumentRoute } from '../names'

const { t } = useI18n()
const errorText = useErrorMessage()
const workspace = useWorkspaceStore()
const { template, values, update, choose, discard, submit } = useCreateDocument()
</script>

<template>
  <h1>{{ t('document.create.title') }}</h1>

  <TemplatePicker v-if="!template" @select="choose" />

  <form v-else @submit.prevent="submit.run()">
    <h2>{{ t('document.form.document_details_title') }}</h2>
    <p>
      {{ t('document.show.selected_template') }}: <strong>{{ template.name }}</strong>
      <button type="button" @click="discard">{{ t('document.form.change_template') }}</button>
    </p>

    <DocumentFields :model-value="values" @change="update" />

    <p v-if="submit.error.value" role="alert">{{ errorText(submit.error.value) }}</p>
    <button type="submit" :disabled="submit.loading.value">{{ t('document.form.create') }}</button>
    <RouterLink
      :to="{ name: DocumentRoute.Index, params: { workspace: workspace.selectedSlug ?? '' } }"
    >
      {{ t('document.form.discard') }}
    </RouterLink>
  </form>
</template>
