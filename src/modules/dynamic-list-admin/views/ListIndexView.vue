<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { useFormat } from '@/core/composables/useFormat'
import { pageCount } from '@/core/utils/pagination'
import { DynamicListAdminRoute } from '../names'
import { useListIndex } from '../composables/useListIndex'

const { t } = useI18n()
const errorText = useErrorMessage()
const format = useFormat()
const { page, lists, load, remove } = useListIndex()

const pages = () => pageCount(lists.value?.meta)

const confirmRemove = (id: string) => {
  if (window.confirm(t('dynamic_list_admin.confirm_delete'))) void remove.run(id)
}
</script>

<template>
  <h1>{{ t('dynamic_list_admin.title') }}</h1>
  <p>{{ t('dynamic_list_admin.desc') }}</p>
  <RouterLink :to="{ name: DynamicListAdminRoute.New }">{{
    t('dynamic_list_admin.new')
  }}</RouterLink>

  <p v-if="load.error.value" role="alert">{{ errorText(load.error.value) }}</p>
  <p v-if="remove.error.value" role="alert">{{ errorText(remove.error.value) }}</p>
  <p v-if="load.loading.value">{{ t('table.loading') }}</p>

  <template v-if="lists">
    <p v-if="lists.data.length === 0">{{ t('table.no_data') }}</p>
    <table v-else>
      <thead>
        <tr>
          <th>{{ t('dynamic_list_admin.name') }}</th>
          <th>{{ t('dynamic_list_admin.slug') }}</th>
          <th>{{ t('dynamic_list_admin.status') }}</th>
          <th>{{ t('dynamic_list_admin.add_to_new_workspaces') }}</th>
          <th>{{ t('dynamic_list_admin.created_at') }}</th>
          <th>{{ t('table.actions') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="list in lists.data" :key="list.id">
          <td>
            <RouterLink :to="{ name: DynamicListAdminRoute.Edit, params: { id: list.id } }">
              {{ list.name }}
            </RouterLink>
          </td>
          <td>{{ list.slug }}</td>
          <td>
            {{ list.is_active ? t('dynamic_list_admin.active') : t('dynamic_list_admin.inactive') }}
          </td>
          <td>
            {{
              list.add_to_new_workspaces ? t('dynamic_list_admin.yes') : t('dynamic_list_admin.no')
            }}
          </td>
          <td>{{ format.date(list.created_at) }}</td>
          <td>
            <RouterLink :to="{ name: DynamicListAdminRoute.Edit, params: { id: list.id } }">
              {{ t('button.edit') }}
            </RouterLink>
            <button v-if="!list.is_protected" type="button" @click="confirmRemove(list.id)">
              {{ t('button.delete') }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <nav v-if="pages() > 1">
      <button type="button" :disabled="page <= 1" @click="page--">
        {{ t('button.previous') }}
      </button>
      <span>{{ t('table.page', { current: page, total: pages() }) }}</span>
      <button type="button" :disabled="page >= pages()" @click="page++">
        {{ t('button.next') }}
      </button>
    </nav>
  </template>
</template>
