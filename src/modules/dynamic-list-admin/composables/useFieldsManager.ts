import { shallowRef } from 'vue'
import { useAction } from '@/core/composables/useAction'
import { sortFields, useDynamicListStore, type DynamicListField } from '@/modules/dynamic-list'
import { masterListApi } from '../api'

export function moveItem<T>(items: readonly T[], index: number, delta: number): T[] {
  const target = index + delta
  const next = [...items]

  if (index < 0 || index >= items.length || target < 0 || target >= items.length) return next

  const [item] = next.splice(index, 1)
  next.splice(target, 0, item as T)

  return next
}

export function useFieldsManager(listId: () => string) {
  const store = useDynamicListStore()
  const fields = shallowRef<DynamicListField[]>([])
  const editing = shallowRef<DynamicListField | 'new' | null>(null)

  const load = useAction(async () => {
    fields.value = sortFields(await masterListApi.fields(listId()))
  })

  const refreshWorkspaceLists = () => store.refresh().catch(() => undefined)

  const afterChange = async () => {
    await load.run()
    await refreshWorkspaceLists()
  }

  const remove = useAction(async (field: DynamicListField) => {
    await masterListApi.destroyField(listId(), field.id)
    await afterChange()
  })

  const move = useAction(async (index: number, delta: number) => {
    const reordered = moveItem(fields.value, index, delta)

    fields.value = reordered.map((field, order) => ({ ...field, order }))

    try {
      await masterListApi.reorderFields(
        listId(),
        reordered.map((field) => field.id),
      )
      await refreshWorkspaceLists()
    } catch (error) {
      await load.run()
      throw error
    }
  })

  const saved = async () => {
    editing.value = null
    await afterChange()
  }

  void load.run()

  return { fields, editing, load, remove, move, saved }
}
