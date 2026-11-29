import { defineModule } from '@/core/module'
import { registerExportEditor } from '@/modules/template-export-manager'
import PdfTemplateEditor from './components/PdfTemplateEditor.vue'
import en from './locales/en.json'
import fa from './locales/fa.json'

export default function exportPdfTemplateEditor() {
  return defineModule({
    id: 'export-pdf-template-editor',
    requires: ['form', 'template-export', 'template-export-manager'],
    locales: { en, fa },
    setup() {
      registerExportEditor({ id: 'pdf_template', component: PdfTemplateEditor })
    },
  })
}
