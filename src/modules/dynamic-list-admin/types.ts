import type { FieldSchema, FieldType } from '@/modules/dynamic-list'

export interface ListInput {
  name: string
  slug: string
  is_active: boolean
  add_to_new_workspaces: boolean
}

export interface FieldInput {
  key: string
  name: string
  type: FieldType
  is_active: boolean
  schema: FieldSchema | null
}
