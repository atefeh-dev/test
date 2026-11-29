<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { useWorkspaceStore } from '@/modules/workspace'
import { useExportList } from '../composables/useExportList'
import { TemplateExportRoute } from '../names'
import ExportForm from './ExportForm.vue'

const props = defineProps<{ templateId: string; versionId?: string }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const workspace = useWorkspaceStore()
const { exports, editing, load, remove, saved } = useExportList(
  () => props.templateId,
  () => props.versionId,
)

const confirmRemove = (id: string) => {
  if (window.confirm(t('template_export.confirm_delete'))) void remove.run(id)
}
</script>

<template>
  <section>
    <h2>{{ t('template_export.title') }}</h2>

    <p v-if="!versionId" role="alert">{{ t('template_export.no_version') }}</p>
    <template v-else>
      <ExportForm
        v-if="editing"
        :key="editing === 'new' ? 'new' : editing.id"
        :template-id="templateId"
        :version-id="versionId"
        :item="editing === 'new' ? null : editing"
        @saved="saved"
        @cancel="editing = null"
      />
      <button v-else type="button" @click="editing = 'new'">{{ t('template_export.new') }}</button>

      <p v-if="load.error.value" role="alert">{{ errorText(load.error.value) }}</p>
      <p v-if="remove.error.value" role="alert">{{ errorText(remove.error.value) }}</p>
      <p v-if="exports.length === 0 && !load.loading.value">{{ t('template_export.empty') }}</p>

      <table v-else>
        <thead>
          <tr>
            <th>{{ t('template_export.table.name') }}</th>
            <th>{{ t('template_export.table.type') }}</th>
            <th>{{ t('template_export.table.status') }}</th>
            <th>{{ t('table.actions') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in exports" :key="item.id">
            <td>{{ item.name }}</td>
            <td>{{ t(`template_export.form.types.${item.type}`) }}</td>
            <td>
              {{
                item.is_active
                  ? t('template_export.status.active')
                  : t('template_export.status.inactive')
              }}
            </td>
            <td>
              <RouterLink
                :to="{
                  name: TemplateExportRoute.Edit,
                  params: {
                    workspace: workspace.selectedSlug ?? '',
                    id: templateId,
                    exportId: item.id,
                  },
                }"
              >
                {{ t('template_export.schema') }}
              </RouterLink>
              <button type="button" @click="editing = item">{{ t('button.edit') }}</button>
              <button type="button" @click="confirmRemove(item.id)">
                {{ t('button.delete') }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </template>
  </section>
</template>
