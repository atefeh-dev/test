import type { RouteRecordRaw } from 'vue-router'
import { WorkspaceRoute } from './names'

export const workspaceRoutes: RouteRecordRaw[] = [
  {
    path: '',
    name: WorkspaceRoute.Dashboard,
    component: () => import('./views/DashboardView.vue'),
  },
]
