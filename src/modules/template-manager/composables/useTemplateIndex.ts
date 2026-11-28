import { ref, shallowRef, watch } from 'vue'
import type { Paginated } from '@/core/api'
import { useAction } from '@/core/composables/useAction'
import { useWorkspaceStore } from '@/modules/workspace'
import { templateApi, type Template } from '@/modules/template'

export const TEMPLATES_PER_PAGE = 15

export function useTemplateIndex() {
  const workspace = useWorkspaceStore()
  const page = ref(1)
  const templates = shallowRef<Paginated<Template> | null>(null)

  const load = useAction(async () => {
    templates.value = await templateApi.index(workspace.selectedSlug!, {
      page: page.value,
      per_page: TEMPLATES_PER_PAGE,
    })
  })

  const remove = useAction(async (id: string) => {
    await templateApi.destroy(workspace.selectedSlug!, id)
    await load.run()
  })

  watch(page, () => void load.run(), { immediate: true })

  return { page, templates, load, remove }
}
