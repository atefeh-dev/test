import type { RouteRecordRaw } from 'vue-router'
import { DynamicListAdminRoute } from './names'

export const adminRoutes: RouteRecordRaw[] = [
  {
    path: 'dynamic-lists',
    children: [
      {
        path: '',
        name: DynamicListAdminRoute.Index,
        component: () => import('./views/ListIndexView.vue'),
      },
      {
        path: 'new',
        name: DynamicListAdminRoute.New,
        component: () => import('./views/ListFormView.vue'),
      },
      {
        path: ':id/edit',
        name: DynamicListAdminRoute.Edit,
        component: () => import('./views/ListFormView.vue'),
      },
    ],
  },
]
