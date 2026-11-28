<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { useFormat } from '@/core/composables/useFormat'
import { pageCount } from '@/core/utils/pagination'
import { useWorkspaceStore } from '@/modules/workspace'
import { useDocumentIndex } from '../composables/useDocumentIndex'
import { DocumentRoute } from '../names'

const { t } = useI18n()
const errorText = useErrorMessage()
const format = useFormat()
const workspace = useWorkspaceStore()
const { page, documents, load, remove } = useDocumentIndex()

const params = () => ({ workspace: workspace.selectedSlug ?? '' })

const confirmRemove = (id: string) => {
  if (window.confirm(t('document.table.confirm_delete'))) void remove.run(id)
}
</script>

<template>
  <h1>{{ t('document.table.title') }}</h1>
  <p>{{ t('document.table.desc') }}</p>
  <RouterLink :to="{ name: DocumentRoute.New, params: params() }">{{
    t('document.create.link')
  }}</RouterLink>

  <p v-if="load.error.value" role="alert">{{ errorText(load.error.value) }}</p>
  <p v-if="remove.error.value" role="alert">{{ errorText(remove.error.value) }}</p>
  <p v-if="load.loading.value">{{ t('document.table.loading') }}</p>

  <template v-if="documents">
    <section v-if="documents.data.length === 0">
      <h2>{{ t('document.table.empty.title') }}</h2>
      <p>{{ t('document.table.empty.desc') }}</p>
      <RouterLink :to="{ name: DocumentRoute.New, params: params() }">
        {{ t('document.table.empty.button') }}
      </RouterLink>
    </section>

    <table v-else>
      <thead>
        <tr>
          <th>{{ t('document.table.title_column') }}</th>
          <th>{{ t('document.table.status') }}</th>
          <th>{{ t('document.table.updated_at') }}</th>
          <th>{{ t('table.actions') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="document in documents.data" :key="document.id">
          <td>
            <RouterLink
              :to="{ name: DocumentRoute.Show, params: { ...params(), id: document.id } }"
            >
              {{ document.title }}
            </RouterLink>
          </td>
          <td>{{ document.status ? t(`document.status.${document.status}`) : '-' }}</td>
          <td>{{ format.date(document.updated_at) }}</td>
          <td>
            <RouterLink
              :to="{ name: DocumentRoute.Show, params: { ...params(), id: document.id } }"
            >
              {{ t('document.table.view') }}
            </RouterLink>
            <button type="button" @click="confirmRemove(document.id)">
              {{ t('document.table.delete') }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <nav v-if="pageCount(documents.meta) > 1">
      <button type="button" :disabled="page <= 1" @click="page--">
        {{ t('button.previous') }}
      </button>
      <span>{{ t('table.page', { current: page, total: pageCount(documents.meta) }) }}</span>
      <button type="button" :disabled="page >= pageCount(documents.meta)" @click="page++">
        {{ t('button.next') }}
      </button>
    </nav>
  </template>
</template>
