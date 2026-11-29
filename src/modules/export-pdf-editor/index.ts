import { defineModule } from '@/core/module'
import { registerExportEditor } from '@/modules/template-export-manager'
import PdfSchemaEditor from './components/PdfSchemaEditor.vue'
import en from './locales/en.json'
import fa from './locales/fa.json'

export default function exportPdfEditor() {
  return defineModule({
    id: 'export-pdf-editor',
    requires: ['form', 'template-export', 'template-export-manager'],
    locales: { en, fa },
    setup() {
      registerExportEditor({ id: 'pdf', component: PdfSchemaEditor })
    },
  })
}
