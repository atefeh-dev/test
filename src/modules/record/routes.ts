import type { RouteRecordRaw } from 'vue-router'
import { RecordRoute } from './names'

export const recordRoutes: RouteRecordRaw[] = [
  {
    path: 'records/:list',
    children: [
      {
        path: '',
        name: RecordRoute.Index,
        component: () => import('./views/RecordIndexView.vue'),
      },
      {
        path: 'new',
        name: RecordRoute.New,
        component: () => import('./views/RecordFormView.vue'),
      },
      {
        path: ':recordId/edit',
        name: RecordRoute.Edit,
        component: () => import('./views/RecordFormView.vue'),
      },
    ],
  },
]
