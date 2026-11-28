<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { useRequest } from '@/core/composables/useRequest'
import { useFormat } from '@/core/composables/useFormat'
import { workspaceApi } from '../api'
import { useWorkspaceStore } from '../store'

const { t } = useI18n()
const errorText = useErrorMessage()
const format = useFormat()
const workspace = useWorkspaceStore()

const statistics = useRequest(() => workspaceApi.statistics(workspace.selectedSlug ?? ''), {
  immediate: workspace.selectedSlug !== null,
})
</script>

<template>
  <h1>{{ t('workspace.dashboard.title') }}</h1>
  <p>{{ t('workspace.dashboard.desc') }}</p>

  <p v-if="statistics.error.value" role="alert">{{ errorText(statistics.error.value) }}</p>
  <dl v-else-if="statistics.data.value">
    <dt>{{ t('workspace.statistics.companies') }}</dt>
    <dd>{{ format.number(statistics.data.value.companies_count) }}</dd>
    <dt>{{ t('workspace.statistics.people') }}</dt>
    <dd>{{ format.number(statistics.data.value.people_count) }}</dd>
    <dt>{{ t('workspace.statistics.documents') }}</dt>
    <dd>{{ format.number(statistics.data.value.documents_count) }}</dd>
    <dt>{{ t('workspace.statistics.templates') }}</dt>
    <dd>{{ format.number(statistics.data.value.templates_count) }}</dd>
  </dl>
</template>
