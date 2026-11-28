import { onMounted, shallowRef, watch } from 'vue'
import { useAction } from '@/core/composables/useAction'
import { useWorkspaceStore } from '@/modules/workspace'
import { recordApi } from '../api'
import type { ListItem } from '../types'

export const RECORD_OPTION_LIMIT = 100

export function useRecordOptions(listId: () => string | undefined) {
  const workspace = useWorkspaceStore()
  const options = shallowRef<ListItem[]>([])

  const load = useAction(async () => {
    const id = listId()
    const slug = workspace.selectedSlug

    if (!id || !slug) {
      options.value = []
      return
    }

    const page = await recordApi.index(slug, id, { per_page: RECORD_OPTION_LIMIT })
    options.value = page.data.map((record) => ({
      value: record.id,
      label: record.title || record.id,
    }))
  })

  onMounted(() => void load.run())
  watch(listId, () => void load.run())

  return { options, loading: load.loading, error: load.error }
}
