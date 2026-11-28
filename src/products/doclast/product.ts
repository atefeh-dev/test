import { defineProduct } from '@/core/module'
import admin from '@/modules/admin'
import auth from '@/modules/auth'
import document from '@/modules/document'
import documentManager from '@/modules/document-manager'
import dynamicList from '@/modules/dynamic-list'
import dynamicListAdmin from '@/modules/dynamic-list-admin'
import form from '@/modules/form'
import formEditor from '@/modules/form-editor'
import record from '@/modules/record'
import template from '@/modules/template'
import templateManager from '@/modules/template-manager'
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
    templateManager(),
    documentManager({ fileNamePrefix: 'doclast-' }),
  ],
})
