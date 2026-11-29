import { api, toFormData, type Resource } from '@/core/api'
import type { FormSchema } from '@/modules/form'
import type { ExportInput, TemplateExport } from './types'

const base = (workspace: string, template: string, version: string) =>
  `workspaces/${workspace}/templates/${template}/versions/${version}/exports`

export interface ExportSchemaResponse {
  export: TemplateExport
  schema: unknown
  formSchema: FormSchema | null
}

export const exportApi = {
  index: (workspace: string, template: string, version: string) =>
    api
      .get<Resource<TemplateExport[]>>(base(workspace, template, version))
      .then((response) => response.data),
  store: (workspace: string, template: string, version: string, data: ExportInput) =>
    api.post<TemplateExport>(base(workspace, template, version), data),
  update: (
    workspace: string,
    template: string,
    version: string,
    id: string,
    data: Partial<ExportInput>,
  ) => api.put<TemplateExport>(`${base(workspace, template, version)}/${id}`, data),
  destroy: (workspace: string, template: string, version: string, id: string) =>
    api.delete(`${base(workspace, template, version)}/${id}`),

  schema: (workspace: string, template: string, version: string, id: string) =>
    api.get<ExportSchemaResponse>(`${base(workspace, template, version)}/${id}/schema`),
  updateSchema: (
    workspace: string,
    template: string,
    version: string,
    id: string,
    schema: unknown,
    sourcePdf?: File | null,
  ) => {
    const url = `${base(workspace, template, version)}/${id}/schema`

    if (!sourcePdf) return api.put<TemplateExport>(url, { schema })

    return api.post<TemplateExport>(
      url,
      toFormData({ _method: 'PUT', schema: JSON.stringify(schema), source_pdf_file: sourcePdf }),
    )
  },
}
