import { generateId } from '@/core/utils/uuid'
import type { FormSchema } from '@/modules/form'
import { logicFields } from './mentions'
import type { PdfItem, PdfItemType, PdfLogic, PdfSchema, PdfSection } from './types'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const renumber = (items: PdfItem[]): PdfItem[] =>
  items.map((item, index) => ({ ...item, order: String((index + 1) * 10) }))

const shift = <T>(list: readonly T[], from: number, delta: number): T[] => {
  const to = from + delta
  const next = [...list]

  if (from < 0 || from >= list.length || to < 0 || to >= list.length) return next

  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved as T)

  return next
}

export function normalizePdfSchema(raw: unknown): PdfSchema {
  const source = raw && typeof raw === 'object' ? (raw as Partial<PdfSchema>) : {}

  return {
    ...source,
    sections: Array.isArray(source.sections) ? source.sections : [],
  }
}

export const newSectionDefaults = (): Omit<PdfSection, 'id'> => ({
  title: '',
  show_header: true,
  show_footer: true,
  show_pagination: true,
  signature_type: 'none',
  items: [],
})

export function addSection(
  schema: PdfSchema,
  section: Partial<Omit<PdfSection, 'id'>> = {},
): { schema: PdfSchema; section: PdfSection } {
  const created: PdfSection = { id: generateId(), ...newSectionDefaults(), ...section }

  return { schema: { ...schema, sections: [...schema.sections, created] }, section: created }
}

export const updateSection = (
  schema: PdfSchema,
  sectionId: string,
  patch: Partial<Omit<PdfSection, 'id'>>,
): PdfSchema => ({
  ...schema,
  sections: schema.sections.map((section) =>
    section.id === sectionId ? { ...section, ...patch } : section,
  ),
})

export const deleteSection = (schema: PdfSchema, sectionId: string): PdfSchema => ({
  ...schema,
  sections: schema.sections.filter((section) => section.id !== sectionId),
})

export const moveSection = (schema: PdfSchema, sectionId: string, delta: number): PdfSchema => {
  const index = schema.sections.findIndex((section) => section.id === sectionId)
  return { ...schema, sections: shift(schema.sections, index, delta) }
}

const withItems = (
  schema: PdfSchema,
  sectionId: string,
  change: (items: PdfItem[]) => PdfItem[],
): PdfSchema => ({
  ...schema,
  sections: schema.sections.map((section) =>
    section.id === sectionId ? { ...section, items: renumber(change(section.items)) } : section,
  ),
})

export function addItem(
  schema: PdfSchema,
  sectionId: string,
  type: PdfItemType,
  afterItemId?: string,
): { schema: PdfSchema; item: PdfItem } {
  const item: PdfItem = { id: generateId(), type, content_html: '' }

  return {
    item,
    schema: withItems(schema, sectionId, (items) => {
      const index = afterItemId ? items.findIndex((existing) => existing.id === afterItemId) : -1
      return index === -1
        ? [...items, item]
        : [...items.slice(0, index + 1), item, ...items.slice(index + 1)]
    }),
  }
}

export const updateItem = (
  schema: PdfSchema,
  sectionId: string,
  itemId: string,
  patch: Partial<Omit<PdfItem, 'id'>>,
): PdfSchema => ({
  ...schema,
  sections: schema.sections.map((section) =>
    section.id === sectionId
      ? {
          ...section,
          items: section.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
        }
      : section,
  ),
})

export const deleteItem = (schema: PdfSchema, sectionId: string, itemId: string): PdfSchema =>
  withItems(schema, sectionId, (items) => items.filter((item) => item.id !== itemId))

export const moveItem = (
  schema: PdfSchema,
  sectionId: string,
  itemId: string,
  delta: number,
): PdfSchema =>
  withItems(schema, sectionId, (items) => {
    const index = items.findIndex((item) => item.id === itemId)
    return shift(items, index, delta)
  })

export const newLogic = (): PdfLogic => ({
  id: generateId(),
  action: 'show',
  target: '',
  value: '',
})

export function itemLabel(items: readonly PdfItem[], itemId: string): string | null {
  let clause = 0
  let remark = 0
  let note = 0

  for (const item of items) {
    if (item.type === 'clause') {
      clause++
      remark = 0
    } else if (item.type === 'remark') remark++
    else if (item.type === 'note') note++

    if (item.id !== itemId) continue

    if (item.type === 'clause') return String(clause)
    if (item.type === 'remark') return `${clause}-${remark}`
    if (item.type === 'note') return String(note)
    return null
  }

  return null
}

export function migrateLogics(schema: PdfSchema, form: FormSchema | null): PdfSchema {
  const fields = logicFields(form)

  if (fields.length === 0) return schema

  return {
    ...schema,
    sections: schema.sections.map((section) => ({
      ...section,
      items: section.items.map((item) =>
        item.logics?.length
          ? {
              ...item,
              logics: item.logics.map((logic) => {
                const target = UUID.test(logic.target)
                  ? logic.target
                  : (fields.find((field) => field.key === logic.target)?.id ?? logic.target)
                const type = fields.find((field) => field.id === target)?.type

                return {
                  ...logic,
                  target,
                  ...(type && !logic.target_type ? { target_type: type } : {}),
                }
              }),
            }
          : item,
      ),
    })),
  }
}

export function prepareForSave(schema: PdfSchema): PdfSchema {
  return {
    ...schema,
    sections: schema.sections.map((section) => ({
      ...section,
      title: section.title.trim() || 'New Section',
      items: section.items.map((item) => {
        const logics = (item.logics ?? []).filter((logic) => logic.target !== '')
        const { logics: previous, ...rest } = item
        void previous

        return logics.length > 0 ? { ...rest, logics } : rest
      }),
    })),
  }
}
