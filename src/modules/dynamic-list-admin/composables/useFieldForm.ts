import { reactive, ref, watch } from 'vue'
import { useAction } from '@/core/composables/useAction'
import { useRequest } from '@/core/composables/useRequest'
import type { DynamicListField, FieldSchema, FieldType } from '@/modules/dynamic-list'
import { masterListApi } from '../api'

export function useFieldForm(listId: () => string, field: DynamicListField | null) {
  const form = reactive({
    key: field?.key ?? '',
    name: field?.name ?? '',
    type: (field?.type ?? 'text') as FieldType,
    is_active: field?.is_active ?? true,
  })
  const schema = ref<FieldSchema | null>(field?.schema ? { ...field.schema } : null)

  watch(
    () => form.type,
    (type, previous) => {
      if (type !== previous && !field?.is_protected) schema.value = null
    },
  )

  const submit = useAction(async () => {
    const data = { ...form, schema: schema.value }

    return field
      ? masterListApi.updateField(listId(), field.id, data)
      : masterListApi.storeField(listId(), data)
  })

  const lists = useRequest(() => masterListApi.activeWithFields())

  return { form, schema, submit, lists }
}
