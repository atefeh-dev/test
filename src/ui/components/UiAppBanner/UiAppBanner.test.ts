import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { UiAppBanner } from '.'

describe('UiAppBanner', () => {
  it('is a warning, filled banner by default, and shows only the parts it is given', () => {
    const wrapper = mount(UiAppBanner, { slots: { default: 'Heads up' } })

    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['ui-app-banner--warning', 'ui-app-banner--filled']),
    )
    expect(wrapper.get('.ui-app-banner__description').text()).toBe('Heads up')
    expect(wrapper.find('.ui-app-banner__icon').exists()).toBe(false)
    expect(wrapper.find('.ui-app-banner__action').exists()).toBe(false)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('shows the left icon, the link and the dismiss icon when enabled', () => {
    const wrapper = mount(UiAppBanner, {
      props: { icon: 'warning', dismissible: true, dismissLabel: 'Dismiss' },
      slots: { default: 'Heads up', action: '<a href="#more">More</a>' },
    })

    expect(wrapper.find('.ui-app-banner__icon').exists()).toBe(true)
    expect(wrapper.get('.ui-app-banner__action a').text()).toBe('More')
    expect(wrapper.get('button').attributes('aria-label')).toBe('Dismiss')
  })

  it('emits dismiss when the dismiss icon is pressed', async () => {
    const wrapper = mount(UiAppBanner, {
      props: { dismissible: true, dismissLabel: 'Dismiss' },
    })

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })

  it('separates the title from the description with the Figma bullet', () => {
    const wrapper = mount(UiAppBanner, { props: { title: 'Title', description: 'Details' } })

    expect(wrapper.get('.ui-app-banner__separator').text()).toBe('∙')
  })
})
