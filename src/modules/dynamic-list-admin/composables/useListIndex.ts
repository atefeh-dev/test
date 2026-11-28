import { ref, shallowRef, watch } from 'vue'
import type { Paginated } from '@/core/api'
import { useAction } from '@/core/composables/useAction'
import { useDynamicListStore, type DynamicList } from '@/modules/dynamic-list'
import { masterListApi } from '../api'

export const LISTS_PER_PAGE = 15

export function useListIndex() {
  const store = useDynamicListStore()
  const page = ref(1)
  const lists = shallowRef<Paginated<DynamicList> | null>(null)

  const load = useAction(async () => {
    lists.value = await masterListApi.index({ page: page.value, per_page: LISTS_PER_PAGE })
  })

  const remove = useAction(async (id: string) => {
    await masterListApi.destroy(id)
    await store.refresh().catch(() => undefined)
    await load.run()
  })

  watch(page, () => void load.run(), { immediate: true })

  return { page, lists, load, remove }
}
