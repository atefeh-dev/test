import { reactive, toRef } from 'vue'
import { useAutoSlug } from '@/core/composables/useAutoSlug'
import { slugify } from '@/core/utils/slug'
import type { PublishInput, Template, TemplateStatus } from '@/modules/template'

export function usePublishForm(template: () => Template) {
  const current = template()
  const form = reactive({
    name: current.name,
    description: current.description ?? '',
    slug: slugify(current.name),
    status: 'draft' as TemplateStatus,
    show_in_front: false,
    is_main_page_form: false,
  })

  useAutoSlug(() => form.name, toRef(form, 'slug'))

  const payload = (): PublishInput => ({
    ...form,
    description: form.description || undefined,
  })

  return { form, payload }
}
