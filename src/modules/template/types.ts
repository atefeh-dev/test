import type { FormSchema } from '@/modules/form'

export const TEMPLATE_STATUSES = ['draft', 'published', 'disabled'] as const

export type TemplateStatus = (typeof TEMPLATE_STATUSES)[number]

export interface Template {
  id: string
  name: string
  description?: string | null
  status?: TemplateStatus
  workspace_id?: string | null
  active_version_id?: string
  slug?: string | null
  show_in_front?: boolean
  is_main_page_form?: boolean
  has_public_template?: boolean
  author?: { id: string; full_name: string }
  form_schema?: FormSchema | null
  created_at?: string
  updated_at?: string
}

export interface TemplateInput {
  name: string
  description?: string
  status?: TemplateStatus
}

export interface PublishInput extends Partial<TemplateInput> {
  slug?: string
  show_in_front?: boolean
  is_main_page_form?: boolean
}
