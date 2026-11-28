import { reactive, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { useAction } from '@/core/composables/useAction'
import { documentApi } from '@/modules/document'
import type { Template } from '@/modules/template'
import { useWorkspaceStore } from '@/modules/workspace'
import { DocumentRoute } from '../names'
import type { DocumentFormValues } from '../types'

export function useCreateDocument() {
  const router = useRouter()
  const workspace = useWorkspaceStore()
  const template = shallowRef<Template | null>(null)
  const values = reactive<DocumentFormValues>({
    title: '',
    file_name: '',
    description: '',
    status: 'draft',
  })

  const update = (patch: Partial<DocumentFormValues>) => Object.assign(values, patch)

  const choose = (selected: Template) => {
    template.value = selected
  }
  const discard = () => {
    template.value = null
  }

  const submit = useAction(async () => {
    const slug = workspace.selectedSlug!
    const document = await documentApi.create(slug, {
      template_id: template.value!.id,
      title: values.title,
      file_name: values.file_name || undefined,
      description: values.description || undefined,
      status: values.status,
    })

    await router.push({ name: DocumentRoute.Show, params: { workspace: slug, id: document.id } })
  })

  return { template, values, update, choose, discard, submit }
}
