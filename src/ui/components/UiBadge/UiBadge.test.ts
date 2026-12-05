import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { UiBadge } from '.'

describe('UiBadge', () => {
  it('draws the Limited tone as a bordered pill', () => {
    const wrapper = mount(UiBadge, { props: { tone: 'limited', shape: 'pill' }, slots: { default: 'Limited' } })

    expect(wrapper.classes()).toEqual(expect.arrayContaining(['ui-badge--limited', 'ui-badge--pill']))
    expect(wrapper.text()).toBe('Limited')
  })
})
