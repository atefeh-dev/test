import { defineProduct } from '@/core/module'
import admin from '@/modules/admin'
import auth from '@/modules/auth'
import document from '@/modules/document'
import documentManager, { DocumentRoute } from '@/modules/document-manager'
import dynamicList from '@/modules/dynamic-list'
import dynamicListAdmin from '@/modules/dynamic-list-admin'
import exportPdfEditor from '@/modules/export-pdf-editor'
import exportPdfTemplateEditor from '@/modules/export-pdf-template-editor'
import form from '@/modules/form'
import formEditor from '@/modules/form-editor'
import record from '@/modules/record'
import template from '@/modules/template'
import templateExport from '@/modules/template-export'
import templateExportManager from '@/modules/template-export-manager'
import startHere, { inWorkspace } from '@/modules/start-here'
import templateManager, { TemplateRoute } from '@/modules/template-manager'
import workspace from '@/modules/workspace'

export default defineProduct({
  id: 'doclast',
  name: { en: 'Doclast', fa: 'داک‌لست' },
  defaults: { locale: 'en', calendar: 'gregorian', theme: 'light' },
  modules: [
    auth({ identifiers: ['email', 'phone'], googleLogin: true }),
    workspace(),
    admin(),
    dynamicList(),
    form(),
    document(),
    formEditor(),
    template(),
    record(),
    dynamicListAdmin(),
    templateExport(),
    templateManager(),
    templateExportManager(),
    exportPdfEditor(),
    exportPdfTemplateEditor(),
    documentManager({ fileNamePrefix: 'doclast-' }),
    // Individuals, organizations and invoices have no target yet: see the module's options.
    startHere({
      targets: {
        templates: inWorkspace(TemplateRoute.Index),
        document: inWorkspace(DocumentRoute.New),
      },
    }),
  ],
})
