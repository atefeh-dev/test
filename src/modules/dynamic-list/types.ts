export const FIELD_TYPES = ['text', 'number', 'note', 'list', 'date', 'checkbox'] as const

export type FieldType = (typeof FIELD_TYPES)[number]
export type ListDisplay = 'dropdown' | 'checkbox' | 'radio'

export interface ListItem {
  value: string | number
  label: string
}

export interface FieldSchema {
  required?: boolean
  multiple?: boolean
  is_column?: boolean
  is_label?: boolean
  minlength?: number
  maxlength?: number
  min?: number
  max?: number
  is_integer?: boolean
  rows_count?: number
  type?: ListDisplay
  dynamic_list_id?: string
  items?: ListItem[]
}

export interface DynamicListField {
  id: string
  key: string
  name: string
  type: FieldType
  order: number
  is_active?: boolean
  is_protected?: boolean
  schema?: FieldSchema | null
  created_at?: string
  updated_at?: string
}

export interface DynamicList {
  id: string
  name: string
  slug: string
  is_active: boolean
  is_public: boolean
  add_to_new_workspaces?: boolean
  is_protected?: boolean
  workspace_id?: string
  created_at: string
  updated_at: string
  fields?: DynamicListField[]
}

export interface DynamicListWithFields extends DynamicList {
  fields: DynamicListField[]
}

export interface DynamicRecord {
  id: string
  workspace_id: string
  dynamic_list_id: string
  created_by: string
  title?: string | null
  fields?: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

export interface RecordInput {
  title?: string
  fields: Record<string, unknown>
}

export type FieldValues = Record<string, unknown>
