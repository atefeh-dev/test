export type TextAlign = 'left' | 'center' | 'right' | 'justify'
export type SignatureSource = 'record' | 'field'

export interface SourcePdf {
  disk?: string
  path?: string
  original_name?: string
  page_count?: number
  mime_type?: string
  file_base64?: string
  file_url?: string
}

export interface FieldPlacement {
  id: string
  field_id: string
  field_key?: string
  page: number
  x: number
  y: number
  width?: number
  font_size: number
  background_color?: string | null
  text_align?: TextAlign
}

export interface SignaturePlacement {
  id: string
  signature_value: string
  signature_source_type: SignatureSource
  signature_label?: string
  page: number
  x: number
  y: number
  width: number
  font_size: number
  background_color?: string | null
}

export interface PdfTemplateSchema {
  version: number
  source_pdf?: SourcePdf
  field_placements: FieldPlacement[]
  signature_placements: SignaturePlacement[]
}

export interface PdfVariable {
  id: string
  key: string
  label: string
  type: string
}

export interface PdfSignatureSource {
  id: string
  label: string
  type: SignatureSource
}
