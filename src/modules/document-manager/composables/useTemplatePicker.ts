import { ref, shallowRef, watch } from 'vue'
import type { Paginated } from '@/core/api'
import { useAction } from '@/core/composables/useAction'
import { templateApi, type Template } from '@/modules/template'
import { useWorkspaceStore } from '@/modules/workspace'

export const TEMPLATES_PER_PAGE = 10

export function useTemplatePicker() {
  const workspace = useWorkspaceStore()
  const page = ref(1)
  const templates = shallowRef<Paginated<Template> | null>(null)

  const load = useAction(async () => {
    templates.value = await templateApi.indexPublic(workspace.selectedSlug!, {
      page: page.value,
      per_page: TEMPLATES_PER_PAGE,
    })
  })

  watch(page, () => void load.run(), { immediate: true })

  return { page, templates, load }
}
