import type { RouteRecordRaw } from 'vue-router'
import { StartHereRoute } from './names'

export const startHereRoutes: RouteRecordRaw[] = [
  {
    path: 'start',
    name: StartHereRoute.Index,
    component: () => import('./views/StartHereView.vue'),
  },
]
