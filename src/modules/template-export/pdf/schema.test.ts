import { describe, expect, it } from 'vitest'
import { item, schema as formSchema, step } from '@/test/fixtures/form'
import { logicFields, mentionHtml, mentionOptions } from './mentions'
import {
  addItem,
  addSection,
  deleteItem,
  deleteSection,
  itemLabel,
  migrateLogics,
  moveItem,
  moveSection,
  normalizePdfSchema,
  prepareForSave,
  updateItem,
  updateSection,
} from './schema'

describe('mentionHtml', () => {
  it('produces exactly what the rich text editor writes, so existing content keeps working', () => {
    expect(mentionHtml('abc-123', 'Company/Name')).toBe(
      '<span class="mention" data-type="mention" data-id="abc-123" data-label="Company/Name" data-mention-suggestion-char="@">@Company/Name</span>',
    )
  })

  it('escapes markup in labels', () => {
    expect(mentionHtml('x', 'A & "B" <c>')).toBe(
      '<span class="mention" data-type="mention" data-id="x" data-label="A &amp; &quot;B&quot; &lt;c&gt;" data-mention-suggestion-char="@">@A &amp; &quot;B&quot; &lt;c&gt;</span>',
    )
  })
})

describe('mentionOptions', () => {
  const form = formSchema(
    [step('main'), step('people', { repeatable: true }), step('other', { repeatable: true })],
    [
      item('name', 'main', 'text', { title: 'Name' }),
      item('party', 'main', 'dynamic_list', {
        title: 'Party',
        meta: {
          dynamic_list_id: 'l',
          fields: [
            { id: 'f1', label: 'Email', key: 'email' },
            { id: 'f2', label: 'Phone' },
          ],
        },
      }),
      item('fee', 'main', 'payment', { title: 'Fee' }),
      item('first', 'people', 'text', { title: 'First' }),
      item('hidden', 'other', 'text', { title: 'Hidden' }),
    ],
  )

  it('offers items outside repeatable steps, with sub-values for records and payments', () => {
    const options = mentionOptions(form)

    expect(options.map((option) => [option.value, option.disabled])).toEqual([
      ['name', false],
      ['party', true],
      ['party_email', false],
      ['party_f2', false],
      ['fee', true],
      ['fee-date', false],
      ['fee-price', false],
    ])
    expect(options.find((option) => option.value === 'party_email')?.parentTitle).toBe('Party')
  })

  it('adds the items of the related repeatable step', () => {
    const values = mentionOptions(form, 'people').map((option) => option.value)

    expect(values).toContain('first')
    expect(values).not.toContain('hidden')
    expect(mentionOptions(null)).toEqual([])
  })
})

describe('sections and items', () => {
  it('adds, updates, moves and deletes sections immutably', () => {
    const start = normalizePdfSchema(null)
    const { schema: one, section } = addSection(start, { title: 'A' })
    const { schema: two } = addSection(one, { title: 'B' })
    const renamed = updateSection(two, section.id, { title: 'Renamed', show_header: false })

    expect(start.sections).toEqual([])
    expect(moveSection(renamed, section.id, 1).sections.map((entry) => entry.title)).toEqual([
      'B',
      'Renamed',
    ])
    expect(renamed.sections[0]).toMatchObject({
      show_header: false,
      signature_type: 'none',
      items: [],
    })
    expect(deleteSection(renamed, section.id).sections.map((entry) => entry.title)).toEqual(['B'])
  })

  it('keeps item order numbers consistent after every change', () => {
    const { schema: withSection, section } = addSection(normalizePdfSchema(null))
    const first = addItem(withSection, section.id, 'clause')
    const second = addItem(first.schema, section.id, 'text')
    const between = addItem(second.schema, section.id, 'remark', first.item.id)
    const orders = (s: ReturnType<typeof addItem>['schema']) =>
      s.sections[0]!.items.map((entry) => [entry.type, entry.order])

    expect(orders(between.schema)).toEqual([
      ['clause', '10'],
      ['remark', '20'],
      ['text', '30'],
    ])

    const moved = moveItem(between.schema, section.id, second.item.id, -2)
    expect(orders(moved)).toEqual([
      ['text', '10'],
      ['clause', '20'],
      ['remark', '30'],
    ])

    expect(orders(deleteItem(moved, section.id, first.item.id))).toEqual([
      ['text', '10'],
      ['remark', '20'],
    ])
    expect(moveItem(moved, section.id, second.item.id, -5).sections[0]!.items[0]!.id).toBe(
      second.item.id,
    )
  })

  it('updates one item and numbers clauses and remarks like the document will', () => {
    const { schema: withSection, section } = addSection(normalizePdfSchema(null))
    let current = withSection
    const ids: string[] = []

    for (const type of ['paragraph', 'clause', 'remark', 'remark', 'clause', 'note'] as const) {
      const added = addItem(current, section.id, type)
      current = added.schema
      ids.push(added.item.id)
    }
    current = updateItem(current, section.id, ids[0]!, { content_html: '<p>x</p>' })

    const items = current.sections[0]!.items
    expect(items[0]!.content_html).toBe('<p>x</p>')
    expect(ids.map((id) => itemLabel(items, id))).toEqual([null, '1', '1-1', '1-2', '2', '1'])
  })
})

describe('logic', () => {
  const form = formSchema(
    [step('s')],
    [item('age-id', 's', 'number', { key: 'age', title: 'Age' })],
  )
  const uuid = '11111111-2222-4333-8444-555555555555'

  it('lists the fields a rule can look at', () => {
    expect(logicFields(form)).toEqual([{ id: 'age-id', key: 'age', label: 'Age', type: 'number' }])
    expect(logicFields(null)).toEqual([])
  })

  it('moves rules that point at a key to the field id and records the field type', () => {
    const { schema: withSection, section } = addSection(normalizePdfSchema(null))
    const { schema: withItem, item: added } = addItem(withSection, section.id, 'text')
    const legacy = updateItem(withItem, section.id, added.id, {
      logics: [
        { id: 'a', action: 'show', target: 'age', value: '18' },
        { id: 'b', action: 'hide', target: uuid, value: 'x' },
      ],
    })

    const migrated = migrateLogics(legacy, form).sections[0]!.items[0]!.logics!

    expect(migrated[0]).toMatchObject({ target: 'age-id', target_type: 'number' })
    expect(migrated[1]).toMatchObject({ target: uuid })
    expect(migrateLogics(legacy, null)).toBe(legacy)
  })

  it('drops rules without a target and gives untitled sections a name when saving', () => {
    const { schema: withSection, section } = addSection(normalizePdfSchema(null))
    const { schema: withItem, item: added } = addItem(withSection, section.id, 'text')
    const dirty = updateItem(withItem, section.id, added.id, {
      logics: [{ id: 'a', action: 'show', target: '', value: '' }],
    })

    const saved = prepareForSave(dirty).sections[0]!

    expect(saved.title).toBe('New Section')
    expect(saved.items[0]).not.toHaveProperty('logics')
  })
})
