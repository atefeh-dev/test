import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { UiAvatar } from '.'

const src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E'
const sizeOf = (props: Record<string, unknown>) =>
  mount(UiAvatar, { props: { src, ...props } }).attributes('style')

describe('UiAvatar', () => {
  it('is decorative unless it is given an alt text', () => {
    expect(mount(UiAvatar, { props: { src } }).attributes('alt')).toBe('')
    expect(mount(UiAvatar, { props: { src, alt: 'Ada' } }).attributes('alt')).toBe('Ada')
  })

  it('takes its size from the design tokens, small by default', () => {
    expect(sizeOf({})).toContain('var(--ui-avatar-size-small)')
    expect(sizeOf({ size: 'compact' })).toContain('var(--ui-avatar-size-compact)')
    expect(sizeOf({ size: 'large' })).toContain('var(--ui-avatar-size-large)')
  })

  it('accepts a pixel size for one-off cases', () => {
    expect(sizeOf({ size: 32 })).toContain('32px')
  })
})
