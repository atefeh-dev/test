import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { UiIcon } from '../UiIcon'
import { UiActionList, UiActionRow } from '.'

const row = (title: string) => ({
  components: { UiActionRow },
  template: `<UiActionRow icon="stack" title="${title}" description="About ${title}"><template #action><button>Go</button></template></UiActionRow>`,
})

describe('UiActionList', () => {
  it('is a list of rows', () => {
    const wrapper = mount({
      components: { UiActionList, A: row('One'), B: row('Two') },
      template: '<UiActionList><A /><B /></UiActionList>',
    })

    expect(wrapper.get('ul').classes()).toContain('ui-action-list')
    expect(wrapper.findAll('li.ui-action-row')).toHaveLength(2)
  })
})

describe('UiActionRow', () => {
  it('shows the icon, title, description and the action', () => {
    const wrapper = mount(row('Explore'))

    expect(wrapper.get('.ui-action-row__title').text()).toBe('Explore')
    expect(wrapper.get('.ui-action-row__description').text()).toBe('About Explore')
    expect(wrapper.get('.ui-action-row__action button').text()).toBe('Go')
    expect(wrapper.find('.ui-icon').exists()).toBe(true)
  })

  it('leaves out the description when it has none', () => {
    const wrapper = mount(UiActionRow, {
      props: { icon: 'stack', title: 'Only a title' },
    })

    expect(wrapper.find('.ui-action-row__description').exists()).toBe(false)
    expect(wrapper.find('.ui-action-row__action').exists()).toBe(false)
  })

  it('draws the icon duotone while hovered or focused, and regular again afterwards', async () => {
    const wrapper = mount(UiActionRow, {
      props: { icon: 'building-office', title: 'Add' },
    })
    const weight = () => wrapper.getComponent(UiIcon).props('weight')

    expect(weight()).toBe('regular')

    await wrapper.trigger('pointerenter')
    expect(weight()).toBe('duotone')

    await wrapper.trigger('pointerleave')
    expect(weight()).toBe('regular')

    await wrapper.trigger('focusin')
    expect(weight()).toBe('duotone')
  })
})
