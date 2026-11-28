import { ref, shallowRef, watch } from 'vue'
import type { Paginated } from '@/core/api'
import { useAction } from '@/core/composables/useAction'
import { documentApi, type Document } from '@/modules/document'
import { useWorkspaceStore } from '@/modules/workspace'

export const DOCUMENTS_PER_PAGE = 15

export function useDocumentIndex() {
  const workspace = useWorkspaceStore()
  const page = ref(1)
  const documents = shallowRef<Paginated<Document> | null>(null)

  const load = useAction(async () => {
    documents.value = await documentApi.index(workspace.selectedSlug!, {
      page: page.value,
      per_page: DOCUMENTS_PER_PAGE,
    })
  })

  const remove = useAction(async (id: string) => {
    await documentApi.destroy(workspace.selectedSlug!, id)
    await load.run()
  })

  watch(page, () => void load.run(), { immediate: true })

  return { page, documents, load, remove }
}
