import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { UiPageNavigation } from '.'

const items = [{ label: 'Doclast' }, { label: 'Records' }, { label: 'People' }]

describe('UiPageNavigation', () => {
  it('lists the crumbs and marks the last one as the current page', () => {
    const wrapper = mount(UiPageNavigation, {
      props: { items, label: 'Page navigation', expandLabel: 'Expand' },
    })
    const current = wrapper.findAll('[aria-current="page"]')

    expect(wrapper.findAll('li')).toHaveLength(3)
    expect(current).toHaveLength(1)
    expect(current[0]!.text()).toBe('People')
  })

  it('offers the expand button only while collapsed, and hands focus to it on request', async () => {
    const wrapper = mount(UiPageNavigation, {
      props: { items, collapsed: false, label: 'Page navigation', expandLabel: 'Expand' },
      attachTo: document.body,
    })

    expect(wrapper.find('button[aria-label="Expand"]').exists()).toBe(false)

    await wrapper.setProps({ collapsed: true })
    const button = wrapper.get('button[aria-label="Expand"]')
    ;(wrapper.vm as unknown as { focusToggle: () => void }).focusToggle()

    expect(document.activeElement).toBe(button.element)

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
        actions: [{ id: 'ask', label: 'Ask', icon: 'chat-text' }],
      },
    })

    await wrapper.get('.ui-page-navigation__action').trigger('click')

    expect(wrapper.emitted('action')).toEqual([['ask']])
  })
})
