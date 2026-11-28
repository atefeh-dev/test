<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import FieldsManager from '../components/FieldsManager.vue'
import { useListForm } from '../composables/useListForm'
import { DynamicListAdminRoute } from '../names'

const { t } = useI18n()
const errorText = useErrorMessage()
const { id, form, saved, load, submit } = useListForm()
</script>

<template>
  <h1>{{ id ? t('dynamic_list_admin.edit_title') : t('dynamic_list_admin.create_title') }}</h1>

  <p v-if="load.error.value" role="alert">{{ errorText(load.error.value) }}</p>

  <form v-else @submit.prevent="submit.run()">
    <label>
      {{ t('dynamic_list_admin.name') }}
      <input v-model="form.name" name="name" required />
    </label>
    <label>
      {{ t('dynamic_list_admin.slug') }}
      <input v-model="form.slug" name="slug" required />
    </label>
    <label>
      <input v-model="form.is_active" type="checkbox" name="is_active" />
      {{ t('dynamic_list_admin.is_active') }}
    </label>
    <label>
      <input v-model="form.add_to_new_workspaces" type="checkbox" name="add_to_new_workspaces" />
      {{ t('dynamic_list_admin.add_to_new_workspaces') }}
    </label>

    <p v-if="submit.error.value" role="alert">{{ errorText(submit.error.value) }}</p>
    <p v-if="saved" role="status">{{ t('message.update_success') }}</p>

    <button type="submit" :disabled="submit.loading.value">
      {{ id ? t('button.update') : t('button.create') }}
    </button>
    <RouterLink :to="{ name: DynamicListAdminRoute.Index }">{{ t('button.back') }}</RouterLink>
  </form>

  <FieldsManager v-if="id" :list-id="id" />
</template>
