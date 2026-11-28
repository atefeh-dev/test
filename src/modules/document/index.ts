import { defineModule } from '@/core/module'

export default function document() {
  return defineModule({ id: 'document', requires: ['form', 'template'] })
}

export { documentApi } from './api'
export {
  DOCUMENT_STEPS,
  effectiveProgress,
  isStepEnabled,
  nextStep,
  previousStep,
  progressAfter,
  startingStep,
} from './wizard'
export type { DocumentStep } from './wizard'
export { DOCUMENT_STATUSES } from './types'
export type {
  CreateDocumentInput,
  Document,
  DocumentDetail,
  DocumentExport,
  DocumentInput,
  DocumentStatus,
  ExportPreview,
  ExportSection,
  PdfPreview,
} from './types'
