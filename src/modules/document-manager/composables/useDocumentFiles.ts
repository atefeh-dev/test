import { onMounted, ref, shallowRef } from 'vue'
import { useAction } from '@/core/composables/useAction'
import { documentApi, type Document } from '@/modules/document'
import { useWorkspaceStore } from '@/modules/workspace'

export function useDocumentFiles(documentId: string) {
  const workspace = useWorkspaceStore()
  const document = shallowRef<Document | null>(null)
  const downloading = ref<string | null>(null)

  const load = useAction(async () => {
    document.value = await documentApi.show(workspace.selectedSlug!, documentId)
  })

  const download = useAction(async (exportId: string) => {
    downloading.value = exportId

    try {
      const { download_url } = await documentApi.downloadUrl(
        workspace.selectedSlug!,
        documentId,
        exportId,
      )
      window.open(download_url, '_blank')
    } finally {
      downloading.value = null
    }
  })

  onMounted(() => void load.run())

  return { document, downloading, load, download }
}
