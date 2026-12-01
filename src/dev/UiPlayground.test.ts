import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import UiPlayground from './UiPlayground.vue'

describe('UiPlayground', () => {
  it('lists every demo and renders the selected one in every language, direction and theme frame', async () => {
    const wrapper = mount(UiPlayground)
    const options = wrapper.findAll('option')

    expect(options.map((option) => option.text())).toContain('UiVisuallyHidden')

    const demo = options.find((option) => option.text() === 'UiVisuallyHidden')!

    await wrapper.find('select').setValue(demo.element.value)
    await flushPromises()

    const frames = wrapper.findAll('section')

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
    // The demo is a lazily imported component, which Vite has to compile on first use.
    await vi.waitFor(
      () => expect(frames.every((frame) => frame.find('button').exists())).toBe(true),
      { timeout: 5000 },
    )
  })
})
