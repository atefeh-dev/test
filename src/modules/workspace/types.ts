import type { User } from '@/modules/auth'

export interface Workspace {
  id: string
  name: string
  slug: string
  created_at: string
  updated_at: string
}

export interface Dashboard {
  user: User
  workspaces: Workspace[]
}

export interface WorkspaceStatistics {
  companies_count: number
  people_count: number
  documents_count: number
  templates_count: number
}
