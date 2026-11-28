<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { useFormat } from '@/core/composables/useFormat'
import { displayValue } from '@/modules/dynamic-list'
import { useWorkspaceStore } from '@/modules/workspace'
import { useRecordList } from '../composables/useRecordList'
import { RecordRoute } from '../names'

const { t } = useI18n()
const errorText = useErrorMessage()
const format = useFormat()
const workspace = useWorkspaceStore()
const { slug, list, columns, page, pages, records, load, remove } = useRecordList()

const params = () => ({ workspace: workspace.selectedSlug ?? '', list: slug.value })

const cell = (type: string, value: unknown) =>
  type === 'date' && typeof value === 'string' ? format.date(value) : displayValue(value)

const confirmRemove = (id: string) => {
  if (window.confirm(t('confirm.delete'))) void remove.run(id)
}
</script>

<template>
  <h1>{{ list?.name }}</h1>
  <RouterLink :to="{ name: RecordRoute.New, params: params() }">{{ t('record.new') }}</RouterLink>

  <p v-if="load.error.value" role="alert">{{ errorText(load.error.value) }}</p>
  <p v-if="remove.error.value" role="alert">{{ errorText(remove.error.value) }}</p>
  <p v-if="load.loading.value">{{ t('table.loading') }}</p>

  <template v-if="records">
    <table v-if="records.data.length > 0">
      <thead>
        <tr>
          <th>{{ t('record.table.title') }}</th>
          <th v-for="field in columns" :key="field.id">{{ field.name }}</th>
          <th>{{ t('record.table.created_at') }}</th>
          <th>{{ t('table.actions') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="record in records.data" :key="record.id">
          <td>
            <RouterLink
              :to="{ name: RecordRoute.Edit, params: { ...params(), recordId: record.id } }"
            >
              {{ record.title || '-' }}
            </RouterLink>
          </td>
          <td v-for="field in columns" :key="field.id">
            {{ cell(field.type, record.fields?.[field.key]) }}
          </td>
          <td>{{ format.date(record.created_at) }}</td>
          <td>
            <button type="button" @click="confirmRemove(record.id)">
              {{ t('button.delete') }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <section v-else>
      <h2>{{ t('record.empty.title') }}</h2>
      <p>{{ t('record.empty.desc') }}</p>
      <RouterLink :to="{ name: RecordRoute.New, params: params() }">
        {{ t('record.empty.button') }}
      </RouterLink>
    </section>

    <nav v-if="pages > 1">
      <button type="button" :disabled="page <= 1" @click="page--">
        {{ t('button.previous') }}
      </button>
      <span>{{ t('table.page', { current: page, total: pages }) }}</span>
      <button type="button" :disabled="page >= pages" @click="page++">
        {{ t('button.next') }}
      </button>
    </nav>
  </template>
</template>
