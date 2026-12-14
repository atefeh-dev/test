import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import UiSidebarTooltip from './UiSidebarTooltip.vue'

const mounted: { unmount: () => void }[] = []

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount())
  document.body.innerHTML = ''
})

// jsdom has no layout: a row's box is whatever the test says it is, and changes when it "scrolls".
function row(box: { top: number }, parent: HTMLElement = document.body) {
  const element = document.createElement('a')
  element.getBoundingClientRect = vi.fn(
    () =>
      ({
        top: box.top,
        bottom: box.top + 28,
        left: 10,
        right: 38,
        width: 28,
        height: 28,
      }) as DOMRect,
  )
  parent.append(element)

  return element
}

function showPill(target: HTMLElement) {
  const wrapper = mount(UiSidebarTooltip, {
    props: { label: 'Home', target, visible: true },
    global: { stubs: { transition: false } },
  })
  mounted.push(wrapper)

  return wrapper
}

const pill = () => document.body.querySelector<HTMLElement>('.ui-sidebar-tooltip')
const scroll = async () => {
  window.dispatchEvent(new Event('scroll'))
  await nextTick()
}

describe('the collapsed rail label pill', () => {
  it('follows its row when something scrolls', async () => {
    const box = { top: 100 }
    showPill(row(box))
    await nextTick()

    expect(pill()?.style.top).toBe('114px')

    box.top = 160
    await scroll()

    // Moved by `translate`, not by `top`: that does not cost a layout.
    expect(pill()?.style.top).toBe('114px')
    expect(pill()?.style.translate).toBe('0px 60px')
  })

  it('follows a scroll inside a container, which does not move the page', async () => {
    const box = { top: 100 }
    const scroller = document.createElement('div')
    document.body.append(scroller)
    showPill(row(box, scroller))
    await nextTick()

    box.top = 70
    // `scroll` does not bubble: the scroller's event is only seen by a capturing listener.
    scroller.dispatchEvent(new Event('scroll'))
    await nextTick()

    expect(pill()?.style.translate).toBe('0px -30px')
  })

  it('ignores a scroll that cannot move its row', async () => {
    const box = { top: 100 }
    const target = row(box)
    const unrelated = document.createElement('div')
    document.body.append(unrelated)
    showPill(target)
    await nextTick()

    const reads = vi.mocked(target.getBoundingClientRect).mock.calls.length
    unrelated.dispatchEvent(new Event('scroll'))
    await nextTick()

    expect(vi.mocked(target.getBoundingClientRect).mock.calls.length).toBe(reads)
  })

  it('goes away when its row is scrolled out of its scroll area', async () => {
    const box = { top: 100 }
    const area = document.createElement('div')
    area.style.overflow = 'auto'
    area.getBoundingClientRect = () => ({ top: 0, bottom: 200 }) as DOMRect
    document.body.append(area)
    showPill(row(box, area))
    await nextTick()
    expect(pill()).not.toBeNull()

    box.top = 400
    await scroll()
    await vi.waitFor(() => expect(pill()).toBeNull())

    box.top = 50
    await scroll()
    expect(pill()).not.toBeNull()
  })

  it('stops listening once its pill is gone', async () => {
    const box = { top: 100 }
    const target = row(box)
    const wrapper = showPill(target)
    await nextTick()

    await wrapper.setProps({ visible: false })
    await vi.waitFor(() => expect(pill()).toBeNull())

    const reads = vi.mocked(target.getBoundingClientRect).mock.calls.length
    await scroll()

    expect(vi.mocked(target.getBoundingClientRect).mock.calls.length).toBe(reads)
  })
})
