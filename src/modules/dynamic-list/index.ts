import { defineModule } from '@/core/module'
import { onSessionEnded } from '@/modules/auth'
import { installDynamicListGuard } from './guards'
import en from './locales/en.json'
import fa from './locales/fa.json'
import { useDynamicListStore } from './store'

export default function dynamicList() {
  return defineModule({
    id: 'dynamic-list',
    requires: ['auth', 'workspace'],
    locales: { en, fa },
    setup({ router }) {
      installDynamicListGuard(router)
      onSessionEnded(() => useDynamicListStore().clear())
    },
  })
}

export { default as DynamicListFieldInput } from './components/DynamicListFieldInput.vue'
export { dynamicListApi, recordApi } from './api'
export {
  buildRecordTitle,
  columnFields,
  defaultFieldValue,
  displayValue,
  fieldConstraints,
  fieldSchema,
  holdsMany,
  listDisplay,
  normalizeValues,
  sortFields,
  updateSchema,
} from './fields'
export { useRecordOptions } from './composables/useRecordOptions'
export { useDynamicListStore } from './store'
export { FIELD_TYPES } from './types'
export type {
  DynamicList,
  DynamicListField,
  DynamicListWithFields,
  DynamicRecord,
  FieldSchema,
  FieldType,
  FieldValues,
  ListDisplay,
  ListItem,
  RecordInput,
} from './types'
