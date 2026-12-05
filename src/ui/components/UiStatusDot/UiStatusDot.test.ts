import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { UiStatusDot } from '.'

describe('UiStatusDot', () => {
  it('is the offline (neutral) dot by default', () => {
    expect(mount(UiStatusDot).classes()).toContain('ui-status-dot--offline')
  })

  it('has a brand type', () => {
    expect(mount(UiStatusDot, { props: { type: 'brand' } }).classes()).toContain('ui-status-dot--brand')
  })

  it('is decorative: hidden from assistive technology', () => {
    expect(mount(UiStatusDot).attributes('aria-hidden')).toBe('true')
  })
})
