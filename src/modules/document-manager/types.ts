import type { DocumentStatus } from '@/modules/document'

export interface DocumentFormValues {
  title: string
  file_name: string
  description: string
  status: DocumentStatus
}
