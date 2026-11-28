import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UiVisuallyHidden from './UiVisuallyHidden.vue'

describe('UiVisuallyHidden', () => {
  it('renders its slot in a span by default', () => {
    const wrapper = mount(UiVisuallyHidden, { slots: { default: 'Close' } })

    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toContain('ui-visually-hidden')
    expect(wrapper.text()).toBe('Close')
  })

  it('renders the requested element', () => {
    const wrapper = mount(UiVisuallyHidden, { props: { as: 'h2' }, slots: { default: 'Title' } })

    expect(wrapper.element.tagName).toBe('H2')
  })
})
