import { defineModule } from '@/core/module'
import { registerTemplateTab } from '@/modules/template-manager'
import ExportsTab from './components/ExportsTab.vue'
import en from './locales/en.json'
import fa from './locales/fa.json'
import { exportRoutes } from './routes'

export default function templateExportManager() {
  return defineModule({
    id: 'template-export-manager',
    requires: ['workspace', 'template', 'template-manager', 'template-export'],
    routes: { workspace: exportRoutes },
    locales: { en, fa },
    setup() {
      registerTemplateTab({
        id: 'exports',
        label: 'template_export.title',
        order: 30,
        component: ExportsTab,
      })
    },
  })
}

export { TemplateExportRoute } from './names'
export { exportEditors, registerExportEditor } from './editors'
export type { ExportEditor } from './editors'
