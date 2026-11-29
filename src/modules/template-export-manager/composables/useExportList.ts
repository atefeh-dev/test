import { shallowRef } from 'vue'
import { useAction } from '@/core/composables/useAction'
import { exportApi, type TemplateExport } from '@/modules/template-export'
import { useWorkspaceStore } from '@/modules/workspace'

export function useExportList(templateId: () => string, versionId: () => string | undefined) {
  const workspace = useWorkspaceStore()
  const exports = shallowRef<TemplateExport[]>([])
  const editing = shallowRef<TemplateExport | 'new' | null>(null)

  const load = useAction(async () => {
    const version = versionId()

    exports.value = version
      ? await exportApi.index(workspace.selectedSlug!, templateId(), version)
      : []
  })

  const remove = useAction(async (id: string) => {
    await exportApi.destroy(workspace.selectedSlug!, templateId(), versionId()!, id)
    await load.run()
  })

  const saved = async () => {
    editing.value = null
    await load.run()
  }

  void load.run()

  return { exports, editing, load, remove, saved }
}
