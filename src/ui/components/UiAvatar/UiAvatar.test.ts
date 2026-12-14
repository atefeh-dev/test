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

  it('draws the initials of the name when there is no picture, hidden from assistive technology', () => {
    const wrapper = mount(UiAvatar, { props: { name: 'ali hariri' } })

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.text()).toBe('AH')
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('style')).toContain('var(--ui-avatar-size-small)')
  })

  it('names the initials when given an alt text, and copes with one word or none', () => {
    expect(mount(UiAvatar, { props: { name: 'Ali', alt: 'Ali' } }).attributes('role')).toBe('img')
    expect(mount(UiAvatar, { props: { name: 'Ali' } }).text()).toBe('A')
    expect(mount(UiAvatar, { props: {} }).text()).toBe('')
  })
})
