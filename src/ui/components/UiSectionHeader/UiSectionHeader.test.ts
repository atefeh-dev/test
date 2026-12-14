import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { UiSectionHeader } from '.'

describe('UiSectionHeader', () => {
  it('renders an h2 title and the description', () => {
    const wrapper = mount(UiSectionHeader, {
      props: { title: 'Title', description: 'Details' },
    })

    expect(wrapper.get('h2').text()).toBe('Title')
    expect(wrapper.get('.ui-section-header__description').text()).toBe('Details')
    expect(wrapper.classes()).toContain('ui-section-header--default')
  })

  it('lets the page choose the heading level and drops a missing description', () => {
    const wrapper = mount(UiSectionHeader, {
      props: { title: 'Title', as: 'h3', variant: 'bold' },
    })

    expect(wrapper.find('h3').exists()).toBe(true)
    expect(wrapper.find('.ui-section-header__description').exists()).toBe(false)
    expect(wrapper.classes()).toContain('ui-section-header--bold')
  })
})
