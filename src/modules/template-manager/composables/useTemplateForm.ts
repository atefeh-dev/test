import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAction } from '@/core/composables/useAction'
import { templateApi, type TemplateInput } from '@/modules/template'
import { useWorkspaceStore } from '@/modules/workspace'
import { TemplateRoute } from '../names'

export function useCreateTemplate() {
  const router = useRouter()
  const workspace = useWorkspaceStore()
  const form = reactive<Required<TemplateInput>>({ name: '', description: '', status: 'draft' })

  const submit = useAction(async () => {
    await templateApi.store(workspace.selectedSlug!, {
      name: form.name,
      description: form.description || undefined,
      status: form.status,
    })
    await router.push({
      name: TemplateRoute.Index,
      params: { workspace: workspace.selectedSlug! },
    })
  })

  return { form, submit }
}
