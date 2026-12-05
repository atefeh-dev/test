import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { UiPageNavigation } from '.'

const items = [{ label: 'Doclast' }, { label: 'Records' }, { label: 'People' }]

describe('UiPageNavigation', () => {
  it('lists the crumbs and marks the last one as the current page', () => {
    const wrapper = mount(UiPageNavigation, {
      props: { items, label: 'Page navigation', expandLabel: 'Expand', collapseLabel: 'Collapse' },
    })
    const current = wrapper.findAll('[aria-current="page"]')

    expect(wrapper.findAll('li')).toHaveLength(3)
    expect(current).toHaveLength(1)
    expect(current[0]!.text()).toBe('People')
  })

  it('keeps one toggle in place and only swaps its name while collapsed', async () => {
    const wrapper = mount(UiPageNavigation, {
      props: { items, collapsed: false, label: 'Page navigation', expandLabel: 'Expand', collapseLabel: 'Collapse' },
      attachTo: document.body,
    })

    expect(wrapper.find('button[aria-label="Expand"]').exists()).toBe(false)
    expect(wrapper.find('button[aria-label="Collapse"]').exists()).toBe(true)

    await wrapper.setProps({ collapsed: true })
    const button = wrapper.get('button[aria-label="Expand"]')

    expect(wrapper.find('button[aria-label="Collapse"]').exists()).toBe(false)

    await button.trigger('click')

    expect(wrapper.emitted('toggle')).toHaveLength(1)
    wrapper.unmount()
  })

  it('emits the id of the action that was pressed', async () => {
    const wrapper = mount(UiPageNavigation, {
      props: {
        items,
        label: 'Page navigation',
        expandLabel: 'Expand',
        collapseLabel: 'Collapse',
        actions: [{ id: 'ask', label: 'Ask', icon: 'chat-text' }],
      },
    })

    await wrapper.get('.ui-page-navigation__action').trigger('click')

    expect(wrapper.emitted('action')).toEqual([['ask']])
  })

  it('lets a crumb mark itself as the current page instead of the last one', () => {
    const wrapper = mount(UiPageNavigation, {
      props: {
        items: [{ label: 'Home' }, { label: 'Records', current: true }, { label: 'Draft' }],
        label: 'Page navigation',
        expandLabel: 'Expand',
        collapseLabel: 'Collapse',
      },
    })

    expect(wrapper.get('[aria-current="page"]').text()).toBe('Records')
  })

  it('shows the brand with its image sized by the component', () => {
    const wrapper = mount(UiPageNavigation, {
      props: {
        items,
        brand: { label: 'Doclast', image: 'tile.svg' },
        label: 'Page navigation',
        expandLabel: 'Expand',
        collapseLabel: 'Collapse',
      },
    })

    expect(wrapper.get('.ui-page-navigation__brand').text()).toBe('Doclast')
    expect(wrapper.get('.ui-page-navigation__brand img').attributes('width')).toBe('20')
  })

  it('draws the side panel toggle only when it has a name, and reports its state', async () => {
    const props = { items, label: 'Page navigation', expandLabel: 'Expand', collapseLabel: 'Collapse' }
    const without = mount(UiPageNavigation, { props })
    const wrapper = mount(UiPageNavigation, { props: { ...props, panelLabel: 'Panel', panelOpen: true } })
    const toggle = wrapper.get('button[aria-label="Panel"]')

    expect(without.find('.ui-page-navigation__panel-toggle').exists()).toBe(false)
    expect(toggle.attributes('aria-expanded')).toBe('true')

    await toggle.trigger('click')

    expect(wrapper.emitted('togglePanel')).toHaveLength(1)
  })
})
