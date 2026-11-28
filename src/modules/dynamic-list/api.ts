import { api, type PageParams, type Paginated, type Resource } from '@/core/api'
import type { DynamicListWithFields, DynamicRecord, RecordInput } from './types'

export const dynamicListApi = {
  withFields: (workspace: string) =>
    api
      .get<Resource<DynamicListWithFields[]>>(`workspaces/${workspace}/dynamic-lists/with-fields`)
      .then((response) => response.data),
}

export const recordApi = {
  index: (workspace: string, listId: string, params?: PageParams) =>
    api.get<Paginated<DynamicRecord>>(`workspaces/${workspace}/records`, {
      params: { ...params, dynamic_list_id: listId },
    }),
  show: (workspace: string, id: string) =>
    api.get<DynamicRecord>(`workspaces/${workspace}/records/${id}`),
  store: (workspace: string, listId: string, data: RecordInput) =>
    api.post<DynamicRecord>(`workspaces/${workspace}/records`, {
      ...data,
      dynamic_list_id: listId,
    }),
  update: (workspace: string, id: string, data: RecordInput) =>
    api.put<DynamicRecord>(`workspaces/${workspace}/records/${id}`, data),
  destroy: (workspace: string, id: string) => api.delete(`workspaces/${workspace}/records/${id}`),
}
