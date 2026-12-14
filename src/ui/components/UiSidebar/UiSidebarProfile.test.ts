import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { UiSidebarAccount, UiSidebarProfile } from '.'

const inSidebar = (props: Record<string, unknown>) => mount(UiSidebarProfile, { props })

describe('UiSidebarProfile', () => {
  it('shows the avatar with its initials and the name', () => {
    const wrapper = inSidebar({ name: 'Ali Hariri' })

    expect(wrapper.find('.ui-sidebar-profile__name').text()).toBe('Ali Hariri')
    expect(wrapper.find('.ui-avatar--initials').text()).toBe('AH')
    expect(wrapper.find('.ui-sidebar-profile__identity').element.tagName).toBe('DIV')
    expect(wrapper.find('.ui-sidebar-profile__identity').attributes('aria-label')).toBe(
      'Ali Hariri',
    )
  })

  it('names the identity by its label and becomes a link', () => {
    const wrapper = mount(UiSidebarProfile, {
      props: { name: 'Ali Hariri', label: 'Ali Hariri, Profile' },
      attrs: { href: '#profile' },
    })

    expect(wrapper.get('a').attributes('aria-label')).toBe('Ali Hariri, Profile')
  })

  it('draws only its actions when it has no name, and none when it has no actions', () => {
    const none = mount(UiSidebarProfile, { props: {} })
    const actions = mount(UiSidebarProfile, { slots: { actions: '<button>Exit</button>' } })

    expect(none.find('.ui-sidebar-profile__identity').exists()).toBe(false)
    expect(none.find('.ui-sidebar-profile__actions').exists()).toBe(false)
    expect(actions.find('.ui-sidebar-profile__actions button').text()).toBe('Exit')
  })
})

describe('UiSidebarAccount', () => {
  it('shows who it is and what the account is, the role only when given', () => {
    const full = mount(UiSidebarAccount, { props: { name: 'Ali Hariri', role: 'Administrator' } })
    const bare = mount(UiSidebarAccount, { props: { name: 'Ali Hariri' } })

    expect(full.get('.ui-sidebar-account__name').text()).toBe('Ali Hariri')
    expect(full.get('.ui-sidebar-account__role').text()).toBe('Administrator')
    expect(bare.find('.ui-sidebar-account__role').exists()).toBe(false)
  })
})
