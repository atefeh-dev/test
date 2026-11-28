import { defineModule } from '@/core/module'

export default function template() {
  return defineModule({ id: 'template', requires: ['form'] })
}

export { templateApi } from './api'
export { TEMPLATE_STATUSES } from './types'
export type { PublishInput, Template, TemplateInput, TemplateStatus } from './types'
