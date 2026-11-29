import { computed, ref, shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import { useAction } from '@/core/composables/useAction'
import { templateApi } from '@/modules/template'
import { exportApi, type ExportSchemaResponse } from '@/modules/template-export'
import { useWorkspaceStore } from '@/modules/workspace'

const snapshot = (value: unknown) => JSON.stringify(value ?? null)

export function useExportEditorPage() {
  const route = useRoute()
  const workspace = useWorkspaceStore()
  const templateId = String(route.params.id)
  const exportId = String(route.params.exportId)

  const versionId = ref<string | null>(null)
  const loaded = shallowRef<ExportSchemaResponse | null>(null)
  const schema = shallowRef<unknown>(null)
  const baseline = ref(snapshot(null))
  const saved = ref(false)
  const sourceFile = shallowRef<File | null>(null)
  const revision = ref(0)

  const dirty = computed(
    () => sourceFile.value !== null || snapshot(schema.value) !== baseline.value,
  )

  const load = useAction(async () => {
    const template = await templateApi.show(workspace.selectedSlug!, templateId)

    if (!template.active_version_id) throw new Error('This template has no active version')

    versionId.value = template.active_version_id
    loaded.value = await exportApi.schema(
      workspace.selectedSlug!,
      templateId,
      template.active_version_id,
      exportId,
    )
    schema.value = loaded.value.schema
    baseline.value = snapshot(schema.value)
    sourceFile.value = null
    revision.value++
  })

  const update = (next: unknown) => {
    saved.value = false
    schema.value = next
  }

  const setFile = (file: File | null) => {
    saved.value = false
    sourceFile.value = file
  }

  const save = useAction(async () => {
    saved.value = false

    const uploaded = sourceFile.value !== null

    await exportApi.updateSchema(
      workspace.selectedSlug!,
      templateId,
      versionId.value!,
      exportId,
      schema.value,
      sourceFile.value,
    )

    if (uploaded) await load.run()
    else baseline.value = snapshot(schema.value)

    saved.value = true
  })

  void load.run()

  return {
    templateId,
    exportId,
    loaded,
    schema,
    dirty,
    saved,
    revision,
    load,
    update,
    setFile,
    save,
  }
}
