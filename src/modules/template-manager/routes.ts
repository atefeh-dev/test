import type { RouteRecordRaw } from 'vue-router'
import { TemplateRoute } from './names'

export const templateRoutes: RouteRecordRaw[] = [
  {
    path: 'templates',
    children: [
      {
        path: '',
        name: TemplateRoute.Index,
        component: () => import('./views/TemplateIndexView.vue'),
      },
      {
        path: 'new',
        name: TemplateRoute.New,
        component: () => import('./views/TemplateCreateView.vue'),
      },
      {
        path: ':id',
        name: TemplateRoute.Show,
        component: () => import('./views/TemplateShowView.vue'),
      },
    ],
  },
]
