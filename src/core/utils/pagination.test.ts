import { describe, expect, it } from 'vitest'
import { pageCount } from './pagination'

describe('pageCount', () => {
  it('prefers the backend last page and otherwise derives it', () => {
    expect(pageCount({ current_page: 1, per_page: 15, total: 100, last_page: 7 })).toBe(7)
    expect(pageCount({ current_page: 1, per_page: 15, total: 31 })).toBe(3)
    expect(pageCount({ current_page: 1, per_page: 15, total: 0 })).toBe(1)
    expect(pageCount(undefined)).toBe(1)
  })
})
