import type { FormAnswers, FormSchema } from '@/modules/form'
import type { Template } from '@/modules/template'

export const DOCUMENT_STATUSES = ['draft', 'completed'] as const

export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number]

export interface DocumentExport {
  id: string
  template_export_id?: string
  template_export?: { id: string; name?: string; filename?: string }
  index?: number
  created_at?: string
}

export interface Document {
  id: string
  workspace_id?: string
  instance_id: string
  title: string
  description?: string | null
  status?: DocumentStatus
  file_name?: string | null
  progress?: number | null
  exports?: DocumentExport[]
  creator?: { id: string; full_name: string }
  created_at?: string
  updated_at?: string
}

export interface DocumentDetail {
  document: Document
  template: Template
  form: { schema: FormSchema; data: FormAnswers }
}

export interface DocumentInput {
  title?: string
  description?: string
  status?: DocumentStatus
  file_name?: string
  progress?: number
}

export interface CreateDocumentInput {
  template_id: string
  title: string
  file_name?: string
  description?: string
  status?: DocumentStatus
}

export interface ExportSection {
  header?: string | null
  footer?: string | null
  content: string
  [key: string]: unknown
}

export interface ExportPreview {
  id: string
  name: string
  type: string
  filename?: string
  final_filename?: string
  content: { sections?: ExportSection[]; [key: string]: unknown }
}

export interface PdfPreview {
  filename: string
  mime_type: string
  file_base64: string
}
