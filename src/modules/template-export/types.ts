export const EXPORT_TYPES = ['pdf', 'pdf_template'] as const

export type ExportType = (typeof EXPORT_TYPES)[number]

export interface TemplateExport {
  id: string
  name: string
  filename: string
  description?: string | null
  type: ExportType
  is_active: boolean
  schema?: unknown
  created_at?: string
  updated_at?: string
}

export interface ExportInput {
  name: string
  filename: string
  description?: string
  type: ExportType
  is_active: boolean
}
