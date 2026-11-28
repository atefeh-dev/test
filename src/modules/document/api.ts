import { api, type PageParams, type Paginated, type Resource } from '@/core/api'
import type { FormAnswers } from '@/modules/form'
import type {
  CreateDocumentInput,
  Document,
  DocumentDetail,
  DocumentInput,
  ExportPreview,
  PdfPreview,
} from './types'

const base = (workspace: string) => `workspaces/${workspace}/documents`

export const documentApi = {
  index: (workspace: string, params?: PageParams) =>
    api.get<Paginated<Document>>(base(workspace), { params }),
  show: (workspace: string, id: string) => api.get<Document>(`${base(workspace)}/${id}`),
  detail: (workspace: string, id: string) =>
    api.get<DocumentDetail>(`${base(workspace)}/${id}/detail`),
  create: (workspace: string, data: CreateDocumentInput) =>
    api.post<Document>(`${base(workspace)}/create-with-instance`, data),
  update: (workspace: string, id: string, data: DocumentInput) =>
    api.put<Document>(`${base(workspace)}/${id}`, data),
  destroy: (workspace: string, id: string) => api.delete(`${base(workspace)}/${id}`),

  saveFormData: (workspace: string, instanceId: string, answers: FormAnswers) =>
    api.put(`workspaces/${workspace}/instances/${instanceId}/form-data`, { steps: answers.steps }),

  exportPreviews: (workspace: string, id: string) =>
    api
      .get<Resource<ExportPreview[]>>(`${base(workspace)}/${id}/export-previews`)
      .then((response) => response.data),
  saveExports: (
    workspace: string,
    id: string,
    exports: Array<{ id: string; content: ExportPreview['content'] }>,
  ) => api.put(`${base(workspace)}/${id}/exports`, { exports }),
  pdfPreview: (workspace: string, id: string, exportId: string) =>
    api
      .get<Resource<PdfPreview>>(`${base(workspace)}/${id}/exports/${exportId}/preview`)
      .then((response) => response.data),
  downloadUrl: (workspace: string, id: string, exportId: string) =>
    api
      .get<
        Resource<{ download_url: string; filename: string }>
      >(`${base(workspace)}/${id}/exports/${exportId}/download`)
      .then((response) => response.data),
}
