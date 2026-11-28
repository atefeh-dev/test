<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { TEMPLATE_STATUSES } from '@/modules/template'
import { useWorkspaceStore } from '@/modules/workspace'
import { useCreateTemplate } from '../composables/useTemplateForm'
import { TemplateRoute } from '../names'

const { t } = useI18n()
const errorText = useErrorMessage()
const workspace = useWorkspaceStore()
const { form, submit } = useCreateTemplate()
</script>

<template>
  <h1>{{ t('template.create.title') }}</h1>

  <form @submit.prevent="submit.run()">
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

    <p v-if="submit.error.value" role="alert">{{ errorText(submit.error.value) }}</p>
    <button type="submit" :disabled="submit.loading.value">{{ t('button.create') }}</button>
    <RouterLink
      :to="{ name: TemplateRoute.Index, params: { workspace: workspace.selectedSlug ?? '' } }"
    >
      {{ t('button.cancel') }}
    </RouterLink>
  </form>
</template>
