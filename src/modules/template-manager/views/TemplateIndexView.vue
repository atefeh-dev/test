<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { useFormat } from '@/core/composables/useFormat'
import { pageCount } from '@/core/utils/pagination'
import { useWorkspaceStore } from '@/modules/workspace'
import { useTemplateIndex } from '../composables/useTemplateIndex'
import { TemplateRoute } from '../names'

const { t } = useI18n()
const errorText = useErrorMessage()
const format = useFormat()
const workspace = useWorkspaceStore()
const { page, templates, load, remove } = useTemplateIndex()

const params = () => ({ workspace: workspace.selectedSlug ?? '' })

const confirmRemove = (id: string) => {
  if (window.confirm(t('template.table.confirm_delete'))) void remove.run(id)
}
</script>

<template>
  <h1>{{ t('template.table.title') }}</h1>
  <p>{{ t('template.table.desc') }}</p>
  <RouterLink :to="{ name: TemplateRoute.New, params: params() }">{{
    t('template.create.link')
  }}</RouterLink>

  <p v-if="load.error.value" role="alert">{{ errorText(load.error.value) }}</p>
  <p v-if="remove.error.value" role="alert">{{ errorText(remove.error.value) }}</p>
  <p v-if="load.loading.value">{{ t('template.table.loading') }}</p>

  <template v-if="templates">
    <section v-if="templates.data.length === 0">
      <h2>{{ t('template.table.empty.title') }}</h2>
      <p>{{ t('template.table.empty.desc') }}</p>
      <RouterLink :to="{ name: TemplateRoute.New, params: params() }">
        {{ t('template.table.empty.button') }}
      </RouterLink>
    </section>

    <table v-else>
      <thead>
        <tr>
          <th>{{ t('template.table.name') }}</th>
          <th>{{ t('template.table.description') }}</th>
          <th>{{ t('template.table.status') }}</th>
          <th>{{ t('template.table.author') }}</th>
          <th>{{ t('template.table.updated_at') }}</th>
          <th>{{ t('table.actions') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="template in templates.data" :key="template.id">
          <td>
            <RouterLink
              :to="{ name: TemplateRoute.Show, params: { ...params(), id: template.id } }"
            >
              {{ template.name }}
            </RouterLink>
          </td>
          <td>{{ template.description || '-' }}</td>
          <td>{{ template.status ? t(`template.status.${template.status}`) : '-' }}</td>
          <td>{{ template.author?.full_name ?? '-' }}</td>
          <td>{{ format.date(template.updated_at) }}</td>
          <td>
            <RouterLink
              :to="{ name: TemplateRoute.Show, params: { ...params(), id: template.id } }"
            >
              {{ t('template.table.view') }}
            </RouterLink>
            <button type="button" @click="confirmRemove(template.id)">
              {{ t('template.table.delete') }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <nav v-if="pageCount(templates.meta) > 1">
      <button type="button" :disabled="page <= 1" @click="page--">
        {{ t('button.previous') }}
      </button>
      <span>{{ t('table.page', { current: page, total: pageCount(templates.meta) }) }}</span>
      <button type="button" :disabled="page >= pageCount(templates.meta)" @click="page++">
        {{ t('button.next') }}
      </button>
    </nav>
  </template>
</template>
