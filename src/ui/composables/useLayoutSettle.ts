import { onBeforeUnmount, onMounted, type Ref } from 'vue'

export interface LayoutSettleOptions {
  /** The boxes that change place when the arrangement changes. */
  targets: () => HTMLElement[]
  /**
   * Names how the targets are arranged right now, read from the page's own state (`columns`,
   * `stacked`). While the name stays the same the page lays out as usual. When it changes, the
   * layout has switched in one frame, which CSS cannot animate.
   */
  arrangement: () => string
}

// A softened cut, not a move: the boxes start a little faint and come to full strength. Nothing
// travels, so nothing competes with the sidebars, whose own motion is what the eye follows.
const FROM_OPACITY = 0.55
const FALLBACK_DURATION = 140
const FALLBACK_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'

const toMilliseconds = (value: string) => {
  const amount = parseFloat(value)

  if (Number.isNaN(amount)) return FALLBACK_DURATION

  return value.trim().endsWith('ms') ? amount : amount * 1000
}

/**
 * Softens a layout that switches between arrangements.
 *
 * A page that rearranges itself by its width (two columns, then one) does it in a single frame,
 * and when a sidebar is moving that frame lands in the middle of the motion. This composable
 * watches `root`, and when `arrangement` names something new it fades each target in over the
 * project's fast duration, so the switch reads as a settle and not as a cut. It animates `opacity`
 * only, and does nothing under `prefers-reduced-motion`.
 */
export function useLayoutSettle(
  root: Ref<HTMLElement | null | undefined>,
  { targets, arrangement }: LayoutSettleOptions,
) {
  let observer: ResizeObserver | undefined
  let arranged: string | undefined
  const settling = new Map<HTMLElement, Animation>()

  const reduced = () =>
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const settle = (element: HTMLElement) => {
    if (typeof element.animate !== 'function') return

    const style = getComputedStyle(root.value!)

    settling.get(element)?.cancel()

    const animation = element.animate([{ opacity: FROM_OPACITY }, { opacity: 1 }], {
      duration: toMilliseconds(style.getPropertyValue('--ui-motion-duration-fast')),
      easing: style.getPropertyValue('--ui-motion-ease-out').trim() || FALLBACK_EASING,
    })

    settling.set(element, animation)
    animation.onfinish = animation.oncancel = () => {
      if (settling.get(element) === animation) settling.delete(element)
    }
  }

  const observe = () => {
    const current = arrangement()

    if (arranged !== undefined && current !== arranged && !reduced()) targets().forEach(settle)

    arranged = current
  }

  onMounted(() => {
    if (!root.value || typeof ResizeObserver === 'undefined') return

    observer = new ResizeObserver(observe)
    observer.observe(root.value)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    settling.forEach((animation) => animation.cancel())
    settling.clear()
  })
}
