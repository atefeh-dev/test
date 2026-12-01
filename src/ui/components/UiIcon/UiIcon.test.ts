import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UiIcon from './UiIcon.vue'

describe('UiIcon', () => {
  it.each([
    ['caret-right', true],
    ['sidebar-simple', true],
    ['gear', false],
  ] as const)('mirrors %s in right-to-left only when it is directional: %s', (name, mirrored) => {
    const wrapper = mount(UiIcon, { props: { name } })

    expect(wrapper.classes('ui-icon--directional')).toBe(mirrored)
  })

  it('is hidden from assistive technology', () => {
    expect(mount(UiIcon, { props: { name: 'gear' } }).attributes('aria-hidden')).toBe('true')
  })
})
