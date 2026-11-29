import type { FormSignature } from '@/modules/form'

export const PDF_ITEM_TYPES = ['text', 'clause', 'remark', 'note', 'paragraph'] as const
export const SIGNATURE_MODES = ['none', 'last_page', 'footer'] as const

export type PdfItemType = (typeof PDF_ITEM_TYPES)[number]
export type SignatureMode = (typeof SIGNATURE_MODES)[number]

export interface PdfLogic {
  id: string
  action: 'show' | 'hide'
  target: string
  value: string
  target_type?: string
}

export interface PdfItem {
  id: string
  type: PdfItemType
  content_html: string
  order?: string
  title?: string
  related_step?: string
  logics?: PdfLogic[]
}

export interface PdfSection {
  id: string
  title: string
  show_header: boolean
  show_footer: boolean
  show_pagination: boolean
  header_content?: string
  footer_content?: string
  signature_type: SignatureMode
  signature_items?: FormSignature[]
  items: PdfItem[]
}

export interface PdfSchema {
  headerContent?: string
  footerContent?: string
  sections: PdfSection[]
}
