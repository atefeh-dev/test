import { computed, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { ApiError, type Paginated } from '@/core/api'
import { useAction } from '@/core/composables/useAction'
import { pageCount } from '@/core/utils/pagination'
import {
  columnFields,
  recordApi,
  useDynamicListStore,
  type DynamicRecord,
} from '@/modules/dynamic-list'
import { useWorkspaceStore } from '@/modules/workspace'

export const RECORDS_PER_PAGE = 15

export function useRecordList() {
  const { t } = useI18n()
  const route = useRoute()
  const workspace = useWorkspaceStore()
  const lists = useDynamicListStore()

  const slug = computed(() => String(route.params.list))
  const list = computed(() => lists.bySlug(slug.value))
  const columns = computed(() => (list.value ? columnFields(list.value) : []))
  const page = ref(1)
  const records = shallowRef<Paginated<DynamicRecord> | null>(null)

  const pages = computed(() => pageCount(records.value?.meta))

  const load = useAction(async () => {
    await lists.ensure()

    const current = list.value
    const workspaceSlug = workspace.selectedSlug

    if (!current || !workspaceSlug) throw new ApiError(t('record.not_found'), 'http', 404)

    records.value = await recordApi.index(workspaceSlug, current.id, {
      page: page.value,
      per_page: RECORDS_PER_PAGE,
    })
  })

  const remove = useAction(async (id: string) => {
    await recordApi.destroy(workspace.selectedSlug!, id)
    await load.run()
  })

  watch(slug, () => {
    page.value = 1
  })
  watch([slug, page], () => void load.run(), { immediate: true })

  return { slug, list, columns, page, pages, records, load, remove }
}
