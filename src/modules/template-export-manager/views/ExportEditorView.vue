<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave } from 'vue-router'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { TemplateRoute } from '@/modules/template-manager'
import { useWorkspaceStore } from '@/modules/workspace'
import { exportEditors } from '../editors'
import { useExportEditorPage } from '../composables/useExportEditorPage'

const { t } = useI18n()
const errorText = useErrorMessage()
const workspace = useWorkspaceStore()
const page = useExportEditorPage()
const { loaded, schema, dirty, saved, revision, load, update, setFile, save } = page

const editor = computed(() =>
  exportEditors.entries.value.find((entry) => entry.id === loaded.value?.export.type),
)

onBeforeRouteLeave(() => !dirty.value || window.confirm(t('template_export.unsaved_confirm')))
</script>

<template>
  <RouterLink
    :to="{
      name: TemplateRoute.Show,
      params: { workspace: workspace.selectedSlug ?? '', id: page.templateId },
    }"
  >
    {{ t('template_export.back_to_template') }}
  </RouterLink>

  <p v-if="load.error.value" role="alert">{{ errorText(load.error.value) }}</p>
  <p v-else-if="!loaded">{{ t('table.loading') }}</p>

  <template v-else>
    <h1>{{ loaded.export.name }}</h1>

    <component
      :is="editor.component"
      v-if="editor"
      :key="revision"
      :schema="schema"
      :form-schema="loaded.formSchema"
      :export-info="loaded.export"
      @update:schema="update"
      @update:file="setFile"
    />
    <p v-else>{{ t('template_export.no_editor') }}</p>

    <p v-if="save.error.value" role="alert">{{ errorText(save.error.value) }}</p>
    <p v-if="saved" role="status">{{ t('template_export.saved') }}</p>
    <button
      v-if="editor"
      :key="revision"
      type="button"
      :disabled="save.loading.value || !dirty"
      @click="save.run()"
    >
      {{ t('template_export.save') }}
    </button>
  </template>
</template>
