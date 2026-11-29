import { defineModule } from '@/core/module'

export default function templateExport() {
  return defineModule({ id: 'template-export', requires: ['form'] })
}

export { exportApi } from './api'
export type { ExportSchemaResponse } from './api'
export { EXPORT_TYPES } from './types'
export type { ExportInput, ExportType, TemplateExport } from './types'
export {
  addItem,
  addSection,
  deleteItem,
  deleteSection,
  itemLabel,
  migrateLogics,
  moveItem,
  moveSection,
  newLogic,
  newSectionDefaults,
  normalizePdfSchema,
  prepareForSave,
  updateItem,
  updateSection,
} from './pdf/schema'
export { logicFields, mentionHtml, mentionLabel, mentionOptions } from './pdf/mentions'
export type { LogicField, MentionOption } from './pdf/mentions'
export { PDF_ITEM_TYPES, SIGNATURE_MODES } from './pdf/types'
export type {
  PdfItem,
  PdfItemType,
  PdfLogic,
  PdfSchema,
  PdfSection,
  SignatureMode,
} from './pdf/types'
export {
  addFieldPlacement,
  addSignaturePlacement,
  DEFAULT_WIDTH,
  FONT_SIZE,
  normalizePdfTemplateSchema,
  pdfSignatureSources,
  pdfVariables,
  prepareTemplateForSave,
  removePlacement,
  resolveFieldId,
  updatePlacement,
} from './pdf-template/schema'
export type {
  FieldPlacement,
  PdfSignatureSource,
  PdfTemplateSchema,
  PdfVariable,
  SignaturePlacement,
  SourcePdf,
  TextAlign,
} from './pdf-template/types'
