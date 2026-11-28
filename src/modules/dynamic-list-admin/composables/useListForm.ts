import { computed, reactive, ref, shallowRef, toRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAction } from '@/core/composables/useAction'
import { useAutoSlug } from '@/core/composables/useAutoSlug'
import { useDynamicListStore, type DynamicList } from '@/modules/dynamic-list'
import { masterListApi } from '../api'
import { DynamicListAdminRoute } from '../names'
import type { ListInput } from '../types'

export function useListForm() {
  const route = useRoute()
  const router = useRouter()
  const store = useDynamicListStore()

  const id = computed(() => (typeof route.params.id === 'string' ? route.params.id : null))
  const list = shallowRef<DynamicList | null>(null)
  const saved = ref(false)
  const form = reactive<ListInput>({
    name: '',
    slug: '',
    is_active: true,
    add_to_new_workspaces: false,
  })

  if (!id.value) useAutoSlug(() => form.name, toRef(form, 'slug'))

  const load = useAction(async () => {
    if (!id.value) return

    list.value = await masterListApi.show(id.value)
    Object.assign(form, {
      name: list.value.name,
      slug: list.value.slug,
      is_active: list.value.is_active,
      add_to_new_workspaces: list.value.add_to_new_workspaces ?? false,
    })
  })

  const submit = useAction(async () => {
    saved.value = false

    if (id.value) {
      await masterListApi.update(id.value, { ...form })
      await store.refresh().catch(() => undefined)
      await load.run()
      saved.value = true
      return
    }

    await masterListApi.store({ ...form })
    await store.refresh().catch(() => undefined)
    await router.push({ name: DynamicListAdminRoute.Index })
  })

  void load.run()

  return { id, list, form, saved, load, submit }
}
