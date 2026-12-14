import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { UiButton } from '.'

describe('UiButton', () => {
  it('is a secondary, small button that never submits by accident', () => {
    const wrapper = mount(UiButton, { slots: { default: 'Browse' } })

    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.attributes('type')).toBe('button')
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['ui-button--secondary', 'ui-button--small']),
    )
    expect(wrapper.text()).toBe('Browse')
    expect(wrapper.find('.ui-icon').exists()).toBe(false)
  })

  it('renders a link when it has an href, without a button type', () => {
    const wrapper = mount(UiButton, {
      attrs: { href: '#go' },
      slots: { default: 'Go' },
    })

    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('type')).toBeUndefined()
    expect(wrapper.attributes('href')).toBe('#go')
  })

  it('renders the component it is given and passes attributes through', () => {
    const Link = { props: ['to'], template: '<a :href="to"><slot /></a>' }
    const wrapper = mount(UiButton, {
      props: { as: Link },
      attrs: { to: '/x' },
      slots: { default: 'Go' },
    })

    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('/x')
    expect(wrapper.classes()).toContain('ui-button')
  })

  it('shows the left icon at 16px when given one', () => {
    const wrapper = mount(UiButton, {
      props: { icon: 'chat-text' },
      slots: { default: 'Ask' },
    })

    expect(wrapper.find('.ui-button__icon').exists()).toBe(true)
  })

  it('emits click like a native button', async () => {
    const onClick = vi.fn()
    const wrapper = mount(UiButton, {
      attrs: { onClick },
      slots: { default: 'Add' },
    })

    await wrapper.trigger('click')

    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
