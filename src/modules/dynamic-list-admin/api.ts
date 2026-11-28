import { api, type PageParams, type Paginated, type Resource } from '@/core/api'
import type { DynamicList, DynamicListField, DynamicListWithFields } from '@/modules/dynamic-list'
import type { FieldInput, ListInput } from './types'

const lists = 'master/dynamic-lists'

export const masterListApi = {
  index: (params?: PageParams) => api.get<Paginated<DynamicList>>(lists, { params }),
  show: (id: string) => api.get<Resource<DynamicList>>(`${lists}/${id}`).then((r) => r.data),
  store: (data: ListInput) => api.post<DynamicList>(lists, data),
  update: (id: string, data: Partial<ListInput>) => api.put<DynamicList>(`${lists}/${id}`, data),
  destroy: (id: string) => api.delete(`${lists}/${id}`),
  activeWithFields: () =>
    api
      .get<Resource<DynamicListWithFields[]>>(`${lists}/active/with-fields`)
      .then((response) => response.data),

  fields: (listId: string) =>
    api
      .get<Resource<DynamicListField[]>>(`${lists}/${listId}/dynamic-list-fields`)
      .then((response) => response.data),
  storeField: (listId: string, data: FieldInput) =>
    api.post<DynamicListField>(`${lists}/${listId}/dynamic-list-fields`, data),
  updateField: (listId: string, id: string, data: Partial<FieldInput>) =>
    api.put<DynamicListField>(`${lists}/${listId}/dynamic-list-fields/${id}`, data),
  destroyField: (listId: string, id: string) =>
    api.delete(`${lists}/${listId}/dynamic-list-fields/${id}`),
  reorderFields: (listId: string, ids: string[]) =>
    api.put(`${lists}/${listId}/fields/reorder`, { field_ids: ids }),
}
