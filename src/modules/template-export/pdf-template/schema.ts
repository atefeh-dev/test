import { generateId } from '@/core/utils/uuid'
import type { FormSchema } from '@/modules/form'
import type {
  FieldPlacement,
  PdfSignatureSource,
  PdfTemplateSchema,
  PdfVariable,
  SignaturePlacement,
} from './types'

export const FONT_SIZE = { min: 8, max: 72, field: 16, signature: 11 } as const
export const DEFAULT_WIDTH = { field: 0.28, signature: 0.25 } as const

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export const normalizeCoordinate = (value: number): number => Number(clamp(value, 0, 1).toFixed(6))

export function normalizePdfTemplateSchema(raw: unknown): PdfTemplateSchema {
  const source = raw && typeof raw === 'object' ? (raw as Partial<PdfTemplateSchema>) : {}

  return {
    version: source.version ?? 1,
    source_pdf: source.source_pdf,
    field_placements: Array.isArray(source.field_placements) ? source.field_placements : [],
    signature_placements: Array.isArray(source.signature_placements)
      ? source.signature_placements
      : [],
  }
}

export function pdfVariables(form: FormSchema | null): PdfVariable[] {
  return (form?.items ?? []).flatMap((item): PdfVariable[] => {
    if (item.type !== 'dynamic_list') {
      return [{ id: item.id, key: item.key, label: item.title, type: item.type }]
    }

    return (item.meta?.fields ?? []).flatMap((field) => {
      const key = field.key || field.id

      return key
        ? [
            {
              id: `${item.id}_${key}`,
              key,
              label: `${item.title}/${field.label || key}`,
              type: item.type,
            },
          ]
        : []
    })
  })
}

export const pdfSignatureSources = (form: FormSchema | null): PdfSignatureSource[] =>
  (form?.signatures ?? []).map((signature) => ({
    id: signature.value,
    label: signature.label,
    type: signature.type,
  }))

export function resolveFieldId(
  variables: readonly PdfVariable[],
  fieldId: string,
  fieldKey?: string,
): string {
  if (variables.some((variable) => variable.id === fieldId)) return fieldId

  const key = fieldKey?.trim()
  const nested = key ? `${fieldId}_${key}` : ''

  return nested && variables.some((variable) => variable.id === nested) ? nested : fieldId
}

export function addFieldPlacement(
  schema: PdfTemplateSchema,
  variable: PdfVariable,
  page = 1,
): { schema: PdfTemplateSchema; placement: FieldPlacement } {
  const placement: FieldPlacement = {
    id: generateId(),
    field_id: variable.id,
    field_key: variable.key,
    page,
    x: 0.1,
    y: 0.1,
    width: DEFAULT_WIDTH.field,
    font_size: FONT_SIZE.field,
    background_color: null,
    text_align: 'left',
  }

  return {
    schema: { ...schema, field_placements: [...schema.field_placements, placement] },
    placement,
  }
}

export function addSignaturePlacement(
  schema: PdfTemplateSchema,
  source: PdfSignatureSource,
  page = 1,
): { schema: PdfTemplateSchema; placement: SignaturePlacement } {
  const placement: SignaturePlacement = {
    id: generateId(),
    signature_value: source.id,
    signature_source_type: source.type,
    signature_label: source.label,
    page,
    x: 0.1,
    y: 0.1,
    width: DEFAULT_WIDTH.signature,
    font_size: FONT_SIZE.signature,
    background_color: null,
  }

  return {
    schema: { ...schema, signature_placements: [...schema.signature_placements, placement] },
    placement,
  }
}

type PlacementPatch = Partial<Omit<FieldPlacement, 'id'>> & Partial<Omit<SignaturePlacement, 'id'>>

function fit<T extends FieldPlacement | SignaturePlacement>(placement: T, pages?: number): T {
  const width = placement.width === undefined ? undefined : clamp(placement.width, 0.02, 1)
  const x = clamp(placement.x, 0, width === undefined ? 1 : 1 - width)

  return {
    ...placement,
    x: normalizeCoordinate(x),
    y: normalizeCoordinate(placement.y),
    ...(width === undefined ? {} : { width: normalizeCoordinate(width) }),
    page: clamp(Math.round(placement.page), 1, Math.max(1, pages ?? Number.MAX_SAFE_INTEGER)),
    font_size: clamp(Math.round(placement.font_size), FONT_SIZE.min, FONT_SIZE.max),
  }
}

export function updatePlacement(
  schema: PdfTemplateSchema,
  id: string,
  patch: PlacementPatch,
): PdfTemplateSchema {
  const pages = schema.source_pdf?.page_count

  return {
    ...schema,
    field_placements: schema.field_placements.map((placement) =>
      placement.id === id ? fit({ ...placement, ...patch } as FieldPlacement, pages) : placement,
    ),
    signature_placements: schema.signature_placements.map((placement) =>
      placement.id === id
        ? fit({ ...placement, ...patch } as SignaturePlacement, pages)
        : placement,
    ),
  }
}

export const removePlacement = (schema: PdfTemplateSchema, id: string): PdfTemplateSchema => ({
  ...schema,
  field_placements: schema.field_placements.filter((placement) => placement.id !== id),
  signature_placements: schema.signature_placements.filter((placement) => placement.id !== id),
})

export function prepareTemplateForSave(
  schema: PdfTemplateSchema,
  file: File | null,
): PdfTemplateSchema {
  const existing = schema.source_pdf
  const pages = existing?.page_count

  return {
    version: schema.version,
    source_pdf:
      existing || file
        ? {
            disk: existing?.disk,
            path: existing?.path,
            original_name: existing?.original_name ?? file?.name,
            page_count: pages,
          }
        : undefined,
    field_placements: schema.field_placements.map((placement) => fit(placement, pages)),
    signature_placements: schema.signature_placements.map((placement) => fit(placement, pages)),
  }
}
