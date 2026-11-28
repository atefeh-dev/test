import { api, type MessageResponse, type PageParams, type Paginated } from '@/core/api'
import type { FormSchema } from '@/modules/form'
import type { PublishInput, Template, TemplateInput } from './types'

const base = (workspace: string) => `workspaces/${workspace}/templates`

export const templateApi = {
  index: (workspace: string, params?: PageParams) =>
    api.get<Paginated<Template>>(base(workspace), { params }),
  indexPublic: (workspace: string, params?: PageParams) =>
    api.get<Paginated<Template>>(`${base(workspace)}/public`, { params }),
  show: (workspace: string, id: string) => api.get<Template>(`${base(workspace)}/${id}`),
  store: (workspace: string, data: TemplateInput) => api.post<Template>(base(workspace), data),
  update: (workspace: string, id: string, data: Partial<TemplateInput>) =>
    api.put<Template>(`${base(workspace)}/${id}`, data),
  destroy: (workspace: string, id: string) => api.delete(`${base(workspace)}/${id}`),
  publish: (workspace: string, id: string, data: PublishInput) =>
    api.post(`${base(workspace)}/${id}/publish`, data),
  updateFormSchema: (workspace: string, id: string, version: string, schema: FormSchema) =>
    api.put<MessageResponse & { schema: FormSchema }>(
      `${base(workspace)}/${id}/versions/${version}/form-schema`,
      { schema },
    ),
}
