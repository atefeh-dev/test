import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { accountTypeAtLeast } from './accountType'
import { useAuthStore } from './store'
import { ACCOUNT_TYPES, type User } from './types'

describe('account types', () => {
  it('go from the smallest plan to the administrator', () => {
    expect(ACCOUNT_TYPES).toEqual(['free', 'lite', 'pro', 'business', 'administrator'])
  })

  it('compare by plan, and an unknown type is on none', () => {
    expect(accountTypeAtLeast('pro', 'lite')).toBe(true)
    expect(accountTypeAtLeast('pro', 'pro')).toBe(true)
    expect(accountTypeAtLeast('lite', 'business')).toBe(false)
    expect(accountTypeAtLeast('administrator', 'business')).toBe(true)
    expect(accountTypeAtLeast(null, 'free')).toBe(false)
    expect(accountTypeAtLeast(undefined, 'free')).toBe(false)
  })
})

describe('auth store account type', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it("reads the signed-in user's type and answers whether it reaches a plan", () => {
    const auth = useAuthStore()

    expect(auth.accountType).toBeNull()
    expect(auth.isAtLeast('free')).toBe(false)

    auth.setUser({ id: '1', account_type: 'lite' } as User)

    expect(auth.accountType).toBe('lite')
    expect(auth.isAtLeast('lite')).toBe(true)
    expect(auth.isAtLeast('pro')).toBe(false)
  })
})
