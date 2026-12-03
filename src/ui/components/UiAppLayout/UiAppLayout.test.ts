import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UiAppLayout from './UiAppLayout.vue'

describe('UiAppLayout', () => {
  it('keeps the sidebar and the page as its direct children, with no banner row without one', () => {
    const wrapper = mount(UiAppLayout, {
      slots: { sidebar: '<aside class="side" />', default: '<p>page</p>' },
    })

    expect(wrapper.find('.ui-app-layout > .side').exists()).toBe(true)
    expect(wrapper.find('.ui-app-layout > main.ui-app-layout__content p').exists()).toBe(true)
    expect(wrapper.find('.ui-app-layout__banner').exists()).toBe(false)
  })

  it('puts the banner before the sidebar and the page when there is one', () => {
    const wrapper = mount(UiAppLayout, {
      slots: { banner: '<p class="b" />', sidebar: '<aside />', default: '<p />' },
    })

    expect(wrapper.element.firstElementChild?.className).toBe('ui-app-layout__banner')
    expect(wrapper.find('.ui-app-layout__banner .b').exists()).toBe(true)
  })

  it('puts the header after the banner and before the sidebar, with no header row without one', () => {
    const wrapper = mount(UiAppLayout, {
      slots: { banner: '<p />', header: '<nav class="h" />', sidebar: '<aside />', default: '<p />' },
    })
    const classes = [...wrapper.element.children].map((child) => child.className)

    expect(classes.slice(0, 2)).toEqual(['ui-app-layout__banner', 'ui-app-layout__header'])
    expect(wrapper.find('.ui-app-layout__header .h').exists()).toBe(true)
    expect(mount(UiAppLayout, { slots: { default: '<p />' } }).find('.ui-app-layout__header').exists()).toBe(false)
  })
})
