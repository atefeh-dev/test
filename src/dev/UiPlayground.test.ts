import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import UiPlayground from './UiPlayground.vue'

describe('UiPlayground', () => {
  it('renders the selected demo in every language, direction and theme frame', async () => {
    const wrapper = mount(UiPlayground)
    await flushPromises()

    const frames = wrapper.findAll('section')

    expect(wrapper.find('option').text()).toBe('UiVisuallyHidden')
    expect(
      frames.map((frame) => [
        frame.attributes('lang'),
        frame.attributes('dir'),
        frame.attributes('data-theme'),
      ]),
    ).toEqual([
      ['fa', 'rtl', 'light'],
      ['fa', 'rtl', 'dark'],
      ['en', 'ltr', 'light'],
      ['en', 'ltr', 'dark'],
    ])
    await vi.waitFor(() =>
      expect(frames.every((frame) => frame.find('button').exists())).toBe(true),
    )
  })
})
