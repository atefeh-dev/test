import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { ApiError } from '@/core/api'
import { useAction } from '@/core/composables/useAction'
import {
  buildRecordTitle,
  normalizeValues,
  recordApi,
  sortFields,
  useDynamicListStore,
  type FieldValues,
} from '@/modules/dynamic-list'
import { useWorkspaceStore } from '@/modules/workspace'
import { RecordRoute } from '../names'

export function useRecordForm() {
  const { t } = useI18n()
  const route = useRoute()
  const router = useRouter()
  const workspace = useWorkspaceStore()
  const lists = useDynamicListStore()

  const slug = computed(() => String(route.params.list))
  const recordId = computed(() =>
    typeof route.params.recordId === 'string' ? route.params.recordId : null,
  )
  const isEdit = computed(() => recordId.value !== null)
  const list = computed(() => lists.bySlug(slug.value))
  const fields = computed(() =>
    sortFields(list.value?.fields ?? []).filter((field) => field.is_active !== false),
  )

  const values = reactive<FieldValues>({})
  const ready = ref(false)
  const saved = ref(false)

  const replaceValues = (next: FieldValues) => {
    Object.keys(values).forEach((key) => delete values[key])
    Object.assign(values, next)
  }

  const init = useAction(async () => {
    await lists.ensure()

    const workspaceSlug = workspace.selectedSlug

    if (!list.value || !workspaceSlug) throw new ApiError(t('record.not_found'), 'http', 404)

    const record = recordId.value ? await recordApi.show(workspaceSlug, recordId.value) : null

    replaceValues(normalizeValues(fields.value, record?.fields))
    ready.value = true
  })

  const submit = useAction(async () => {
    const workspaceSlug = workspace.selectedSlug
    const current = list.value

    if (!current || !workspaceSlug) throw new ApiError(t('record.not_found'), 'http', 404)

    const payload = {
      title: buildRecordTitle(fields.value, values),
      fields: Object.fromEntries(fields.value.map((field) => [field.key, values[field.key]])),
    }

    saved.value = false

    if (recordId.value) {
      await recordApi.update(workspaceSlug, recordId.value, payload)
      saved.value = true
      return
    }

    await recordApi.store(workspaceSlug, current.id, payload)
    await router.push({
      name: RecordRoute.Index,
      params: { workspace: workspaceSlug, list: slug.value },
    })
  })

  void init.run()

  return { slug, list, fields, values, isEdit, ready, saved, init, submit }
}
