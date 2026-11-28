import { describe, expect, it } from 'vitest'
import { SLUG_PATTERN, slugify } from './slug'

describe('slugify', () => {
  it('produces url-friendly slugs', () => {
    expect(slugify('  My Great_Workspace!  ')).toBe('my-great-workspace')
    expect(SLUG_PATTERN.test(slugify('Acme -- Corp'))).toBe(true)
  })

  it('returns an empty slug when nothing latin remains', () => {
    expect(slugify('شرکت')).toBe('')
  })
})
