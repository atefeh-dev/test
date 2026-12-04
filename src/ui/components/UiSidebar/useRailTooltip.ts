import { ref } from 'vue'

/**
 * Hover and focus tracking behind the collapsed rail's label pill. A part shows the pill while
 * `hovered` is true and hands `target` (and its own label) to `UiSidebarTooltip`.
 */
export function useRailTooltip() {
  const hovered = ref(false)
  const target = ref<HTMLElement | null>(null)

  const onEnter = (event: MouseEvent | FocusEvent) => {
    hovered.value = true
    target.value = event.currentTarget as HTMLElement
  }
  const onLeave = () => {
    hovered.value = false
    target.value = null
  }

  return { hovered, target, onEnter, onLeave }
}
