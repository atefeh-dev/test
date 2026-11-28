import { api } from '@/core/api'
import type { Dashboard, WorkspaceStatistics } from './types'

export const workspaceApi = {
  dashboard: (slug?: string) =>
    api.get<Dashboard>(slug ? `workspaces/${slug}/dashboard` : 'workspaces/dashboard'),
  statistics: (slug: string) => api.get<WorkspaceStatistics>(`workspaces/${slug}/statistics`),
}
