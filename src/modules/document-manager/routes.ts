import type { RouteRecordRaw } from 'vue-router'
import { DocumentRoute } from './names'

export const documentRoutes: RouteRecordRaw[] = [
  {
    path: 'documents',
    children: [
      {
        path: '',
        name: DocumentRoute.Index,
        component: () => import('./views/DocumentIndexView.vue'),
      },
      {
        path: 'new',
        name: DocumentRoute.New,
        component: () => import('./views/DocumentCreateView.vue'),
      },
      {
        path: ':id',
        name: DocumentRoute.Show,
        component: () => import('./views/DocumentShowView.vue'),
      },
    ],
  },
]
