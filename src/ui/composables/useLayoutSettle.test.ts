import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useLayoutSettle } from './useLayoutSettle'

let notify: () => void

class FakeResizeObserver {
  constructor(callback: () => void) {
    notify = callback
  }
  observe() {}
  disconnect() {}
}

const setup = () => {
  const mode = { value: 'columns' }
  const animate = vi.fn(() => ({ cancel: vi.fn() }) as unknown as Animation)
  const Page = defineComponent({
    setup() {
      const root = ref<HTMLElement>()
      useLayoutSettle(root, {
        targets: () => [...root.value!.querySelectorAll<HTMLElement>('.box')],
        arrangement: () => mode.value,
      })

      return () => h('div', { ref: root }, [h('div', { class: 'box' }), h('div', { class: 'box' })])
    },
  })

  mount(Page, { attachTo: document.body })
  document.body
    .querySelectorAll<HTMLElement>('.box')
    .forEach((box) => Object.assign(box, { animate }))

  return { mode, animate }
}

describe('useLayoutSettle', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('fades every box in, without moving it, when the arrangement changes', () => {
    const { mode, animate } = setup()

    notify()
    mode.value = 'stacked'
    notify()

    expect(animate).toHaveBeenCalledTimes(2)
    expect(animate).toHaveBeenCalledWith(
      [{ opacity: 0.55 }, { opacity: 1 }],
      expect.objectContaining({ duration: 140 }),
    )
  })

  it('leaves a layout that only follows the width alone', () => {
    const { animate } = setup()

    notify()
    notify()

    expect(animate).not.toHaveBeenCalled()
  })

  it('does nothing when the user asks for reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))

    const { mode, animate } = setup()

    notify()
    mode.value = 'stacked'
    notify()

    expect(animate).not.toHaveBeenCalled()
  })

  it('does nothing where there is no ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined)

    expect(() => setup()).not.toThrow()
  })
})
