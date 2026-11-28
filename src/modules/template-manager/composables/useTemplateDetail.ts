import { shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import { useAction } from '@/core/composables/useAction'
import type { FormSchema } from '@/modules/form'
import {
  templateApi,
  type PublishInput,
  type Template,
  type TemplateInput,
} from '@/modules/template'
import { useWorkspaceStore } from '@/modules/workspace'

export function useTemplateDetail() {
  const route = useRoute()
  const workspace = useWorkspaceStore()
  const id = String(route.params.id)
  const template = shallowRef<Template | null>(null)

  const load = useAction(async () => {
    template.value = await templateApi.show(workspace.selectedSlug!, id)
  })

  const update = useAction(async (data: Partial<TemplateInput>) => {
    template.value = {
      ...template.value,
      ...(await templateApi.update(workspace.selectedSlug!, id, data)),
    } as Template
  })

  const saveSchema = useAction(async (schema: FormSchema) => {
    const version = template.value?.active_version_id

    if (!version) throw new Error('This template has no active version')

    await templateApi.updateFormSchema(workspace.selectedSlug!, id, version, schema)
    template.value = { ...template.value!, form_schema: schema }
  })

  const publish = useAction(async (data: PublishInput) => {
    await templateApi.publish(workspace.selectedSlug!, id, data)
    template.value = { ...template.value!, has_public_template: true }
  })

  void load.run()

  return { id, template, load, update, saveSchema, publish }
}
