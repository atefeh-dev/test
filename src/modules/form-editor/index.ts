import { defineModule } from '@/core/module'
import en from './locales/en.json'
import fa from './locales/fa.json'

export default function formEditor() {
  return defineModule({
    id: 'form-editor',
    requires: ['form', 'dynamic-list'],
    locales: { en, fa },
  })
}

export { default as FormSchemaEditor } from './components/FormSchemaEditor.vue'
export { useSchemaEditor } from './composables/useSchemaEditor'
export type { SchemaEditor } from './composables/useSchemaEditor'
export { normalizeSchema, validateSchema } from './schema'
export type { SchemaIssue, SchemaIssueCode } from './schema'
