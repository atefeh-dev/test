import { describe, expect, it } from 'vitest'
import { createRegistry } from './registry'

describe('createRegistry', () => {
  it('keeps registrations ordered and reactive', () => {
    const registry = createRegistry<{ id: string; order?: number }>()

    registry.register({ id: 'late', order: 20 })
    registry.register({ id: 'default' })
    registry.register({ id: 'early', order: 10 })

    expect(registry.entries.value.map((entry) => entry.id)).toEqual(['early', 'late', 'default'])
  })

  it('rejects a duplicate id', () => {
    const registry = createRegistry<{ id: string }>()

    registry.register({ id: 'a' })

    expect(() => registry.register({ id: 'a' })).toThrow(/already registered/)
  })
})
