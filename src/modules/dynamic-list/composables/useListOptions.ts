import { computed } from 'vue'
import { fieldSchema } from '../fields'
import type { DynamicListField, ListItem } from '../types'
import { useRecordOptions } from './useRecordOptions'

export function useListOptions(field: () => DynamicListField) {
  const remote = useRecordOptions(() => fieldSchema(field()).dynamic_list_id)

  const options = computed<ListItem[]>(() => {
    const schema = fieldSchema(field())
    return schema.dynamic_list_id ? remote.options.value : (schema.items ?? [])
  })

  return { options, loading: remote.loading, error: remote.error }
}
