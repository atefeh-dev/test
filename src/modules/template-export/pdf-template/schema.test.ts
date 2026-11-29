import { describe, expect, it } from 'vitest'
import { item, schema as formSchema, step } from '@/test/fixtures/form'
import {
  addFieldPlacement,
  addSignaturePlacement,
  normalizeCoordinate,
  normalizePdfTemplateSchema,
  pdfSignatureSources,
  pdfVariables,
  prepareTemplateForSave,
  removePlacement,
  resolveFieldId,
  updatePlacement,
} from './schema'

const form = {
  ...formSchema(
    [step('s')],
    [
      item('name-id', 's', 'text', { key: 'name', title: 'Name' }),
      item('party', 's', 'dynamic_list', {
        title: 'Party',
        meta: {
          dynamic_list_id: 'l',
          fields: [
            { id: 'f1', label: 'Email', key: 'email' },
            { id: 'f2', label: '' },
            { id: '', label: 'x' },
          ],
        },
      }),
    ],
  ),
  signatures: [{ type: 'field' as const, value: 'signer', label: 'Signer' }],
}

describe('variables and signatures', () => {
  it('lists form items, expanding record items into their selected fields', () => {
    expect(pdfVariables(form).map((variable) => [variable.id, variable.label])).toEqual([
      ['name-id', 'Name'],
      ['party_email', 'Party/Email'],
      ['party_f2', 'Party/f2'],
    ])
    expect(pdfVariables(null)).toEqual([])
    expect(pdfSignatureSources(form)).toEqual([{ id: 'signer', label: 'Signer', type: 'field' }])
  })

  it('maps an old field id plus key to the combined id', () => {
    const variables = pdfVariables(form)

    expect(resolveFieldId(variables, 'name-id')).toBe('name-id')
    expect(resolveFieldId(variables, 'party', 'email')).toBe('party_email')
    expect(resolveFieldId(variables, 'ghost', 'x')).toBe('ghost')
  })
})

describe('placements', () => {
  const start = normalizePdfTemplateSchema(null)
  const [name] = pdfVariables(form)

  it('starts from an empty, versioned schema', () => {
    expect(start).toEqual({
      version: 1,
      source_pdf: undefined,
      field_placements: [],
      signature_placements: [],
    })
    expect(
      normalizePdfTemplateSchema({ version: 3, field_placements: 'x' }).field_placements,
    ).toEqual([])
  })

  it('adds field and signature placements with sensible defaults', () => {
    const { schema: withField, placement } = addFieldPlacement(start, name!, 2)
    const { schema: both, placement: signature } = addSignaturePlacement(
      withField,
      pdfSignatureSources(form)[0]!,
    )

    expect(placement).toMatchObject({
      field_id: 'name-id',
      field_key: 'name',
      page: 2,
      width: 0.28,
      font_size: 16,
      text_align: 'left',
    })
    expect(signature).toMatchObject({
      signature_value: 'signer',
      signature_source_type: 'field',
      width: 0.25,
      font_size: 11,
    })
    expect(start.field_placements).toEqual([])
    expect(both.field_placements).toHaveLength(1)
    expect(both.signature_placements).toHaveLength(1)
  })

  it('keeps edited placements on the page, inside the pages that exist, and within font limits', () => {
    const withPdf = { ...start, source_pdf: { page_count: 3 } }
    const { schema, placement } = addFieldPlacement(withPdf, name!)
    const edited = updatePlacement(schema, placement.id, {
      x: 0.95,
      y: 1.4,
      width: 0.5,
      page: 9,
      font_size: 200,
    })
    const result = edited.field_placements[0]!

    expect(result).toMatchObject({ x: 0.5, y: 1, width: 0.5, page: 3, font_size: 72 })
    expect(
      updatePlacement(schema, placement.id, { x: -2, font_size: 1, page: 0 }).field_placements[0],
    ).toMatchObject({ x: 0, font_size: 8, page: 1 })
  })

  it('updates and removes placements by id regardless of kind', () => {
    const { schema, placement } = addFieldPlacement(start, name!)
    const { schema: both, placement: signature } = addSignaturePlacement(
      schema,
      pdfSignatureSources(form)[0]!,
    )
    const moved = updatePlacement(both, signature.id, { background_color: '#ffeecc' })

    expect(moved.signature_placements[0]!.background_color).toBe('#ffeecc')
    expect(removePlacement(moved, placement.id).field_placements).toEqual([])
    expect(removePlacement(moved, signature.id).signature_placements).toEqual([])
  })

  it('rounds coordinates to six places', () => {
    expect(normalizeCoordinate(0.123456789)).toBe(0.123457)
    expect(normalizeCoordinate(-1)).toBe(0)
    expect(normalizeCoordinate(2)).toBe(1)
  })

  it('describes the source file when saving without keeping previews or file contents', () => {
    const { schema } = addFieldPlacement(
      {
        ...start,
        version: 2,
        source_pdf: {
          path: 'p.pdf',
          disk: 'local',
          original_name: 'a.pdf',
          page_count: 2,
          file_base64: 'AAAA',
          file_url: 'http://x',
        },
      },
      name!,
    )

    expect(prepareTemplateForSave(schema, null).source_pdf).toEqual({
      disk: 'local',
      path: 'p.pdf',
      original_name: 'a.pdf',
      page_count: 2,
    })
    expect(prepareTemplateForSave(start, new File(['x'], 'new.pdf')).source_pdf).toMatchObject({
      original_name: 'new.pdf',
    })
    expect(prepareTemplateForSave(start, null).source_pdf).toBeUndefined()
    expect(prepareTemplateForSave(schema, null).version).toBe(2)
  })
})
