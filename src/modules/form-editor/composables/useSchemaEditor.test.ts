import { describe, expect, it } from 'vitest'
import { item, rule, schema, step } from '@/test/fixtures/form'
import { useSchemaEditor } from './useSchemaEditor'

const given = () =>
  schema(
    [step('s1'), step('s2')],
    [item('a', 's1', 'checkbox'), item('b', 's2')],
    [rule('a', true, [{ type: 'hide_item', target: 'b' }])],
  )

describe('useSchemaEditor', () => {
  it('starts on the first step of a normalized schema', () => {
    const editor = useSchemaEditor(null)

    expect(editor.schema.value.steps).toHaveLength(1)
    expect(editor.selectedStep.value?.id).toBe(editor.schema.value.steps[0]!.id)
    expect(editor.dirty.value).toBe(false)
  })

  it('creates items on the selected step and opens them for editing', () => {
    const editor = useSchemaEditor(given())

    editor.selectedStepId.value = 's2'
    const created = editor.createItem('number')

    expect(created.step).toBe('s2')
    expect(editor.itemsOfSelected.value.map((entry) => entry.id)).toEqual(['b', created.id])
    expect(editor.editingItemId.value).toBe(created.id)
    expect(editor.dirty.value).toBe(true)
  })

  it('tracks unsaved changes against the last saved state', () => {
    const editor = useSchemaEditor(given())

    editor.patchItem('a', { title: 'Changed' })
    expect(editor.dirty.value).toBe(true)

    editor.markSaved()
    expect(editor.dirty.value).toBe(false)

    editor.patchItem('a', { title: 'a' })
    expect(editor.dirty.value).toBe(true)
  })

  it('selects a neighbouring step after deleting the selected one and closes dependent editors', () => {
    const editor = useSchemaEditor(given())

    editor.selectedStepId.value = 's2'
    editor.editingItemId.value = 'b'
    editor.logicItemId.value = 'b'
    editor.removeStep('s2')

    expect(editor.selectedStepId.value).toBe('s1')
    expect(editor.editingItemId.value).toBeNull()
    expect(editor.logicItemId.value).toBeNull()
    expect(editor.conditionsOf('a')).toEqual([])
  })

  it('refuses to delete the last step', () => {
    const editor = useSchemaEditor(null)
    const [only] = editor.schema.value.steps

    editor.removeStep(only!.id)

    expect(editor.schema.value.steps).toHaveLength(1)
  })

  it('reports validation issues per item and edits rules', () => {
    const editor = useSchemaEditor(given())

    editor.patchItem('a', { title: '' })
    expect(editor.issuesFor('a').map((issue) => issue.code)).toEqual(['title_required'])
    expect(editor.issuesFor('b')).toEqual([])

    editor.setLogic('a', [])
    expect(editor.conditionsOf('a')).toEqual([])
  })

  it('moves steps and items and returns a detached schema', () => {
    const editor = useSchemaEditor(given())

    editor.shiftStep('s2', -1)
    expect(editor.schema.value.steps.map((entry) => entry.id)).toEqual(['s2', 's1'])

    const out = editor.getSchema()
    out.items[0]!.title = 'mutated'

    expect(editor.schema.value.items[0]!.title).toBe('a')
    expect(out.logic).toHaveLength(1)
  })
})
