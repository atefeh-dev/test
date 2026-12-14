import { describe, expect, it, vi } from 'vitest'
import startHere, { inWorkspace } from '.'
import { StartHereRoute } from './names'

const state = vi.hoisted(() => ({ slug: null as string | null }))

vi.mock('@/modules/workspace', () => ({
  useWorkspaceStore: () => ({ selectedSlug: state.slug }),
}))

describe('start-here module', () => {
  it('is a screen in the workspace area, and the first entry of the main navigation', () => {
    const definition = startHere()
    const [item] = definition.navigation ?? []

    expect(definition.requires).toEqual(['auth', 'workspace'])
    expect(definition.routes?.workspace?.[0]?.name).toBe(StartHereRoute.Index)
    expect(item).toMatchObject({
      placement: 'main',
      icon: 'hand-waving',
      order: 5,
    })
  })
})

describe('inWorkspace', () => {
  it('targets a route for the selected workspace', () => {
    state.slug = 'acme'

    expect(inWorkspace('document.new')()).toEqual({
      name: 'document.new',
      params: { workspace: 'acme' },
    })
  })

  it('leads nowhere before a workspace is selected', () => {
    state.slug = null

    expect(inWorkspace('document.new')()).toBeNull()
  })
})
