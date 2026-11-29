import type { RouteRecordRaw } from 'vue-router'
import { TemplateExportRoute } from './names'

export const exportRoutes: RouteRecordRaw[] = [
  {
    path: 'templates/:id/exports/:exportId',
    name: TemplateExportRoute.Edit,
    component: () => import('./views/ExportEditorView.vue'),
  },
]
