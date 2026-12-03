<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  label: string
  target: HTMLElement | null
  visible: boolean
  brand?: boolean
}>()

const rtl = computed(() => Boolean(props.target && getComputedStyle(props.target).direction === 'rtl'))
const typography = computed(() => {
  if (!props.target) return undefined

  const source = props.target.querySelector<HTMLElement>(
    '.ui-sidebar-item__label, .ui-sidebar-group__label, .ui-sidebar-group__toggle',
  ) ?? props.target
  if (!source) return undefined

  const style = getComputedStyle(source)
  const collapsedBrand =
    props.target.classList.contains('ui-sidebar-item--brand') &&
    props.target.closest('.ui-sidebar--collapsed')
  return {
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
    color: props.brand
      ? 'var(--ui-color-bg-white)'
      : collapsedBrand
        ? 'var(--ui-color-text-sub)'
        : style.color,
  }
})
const layout = computed(() => {
  if (!props.target) return undefined

  const rect = props.target.getBoundingClientRect()
  const icon = props.target.querySelector<HTMLElement>('.ui-icon, .ui-avatar')
  const iconRect = icon?.getBoundingClientRect()
  const iconStart = iconRect ? iconRect.left : rect.left
  const iconEnd = iconRect ? iconRect.right : rect.right
  const iconWidth = iconRect?.width ?? 20
  const iconGap = 4
  const railOverlap = 4

  return {
    top: `${rect.top + rect.height / 2}px`,
    left: rtl.value ? `${iconEnd + railOverlap}px` : `${iconStart - railOverlap}px`,
    '--ui-sidebar-tooltip-label-offset': `${railOverlap + iconWidth + iconGap}px`,
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="ui-sidebar-pill">
      <span
        v-if="visible && label && target"
        class="ui-sidebar-tooltip"
        :class="{ 'ui-sidebar-tooltip--rtl': rtl, 'ui-sidebar-tooltip--brand': brand }"
        :style="[layout, typography]"
        aria-hidden="true"
      >
        <span class="ui-sidebar-tooltip__label">{{ label }}</span>
      </span>
    </Transition>
  </Teleport>
</template>

<style lang="scss">
@layer ui.components {
  .ui-sidebar-tooltip {
    position: fixed;
    z-index: 1000;
    display: flex;
    align-items: center;
    inline-size: max-content;
    max-inline-size: min(240px, calc(100vw - 32px));
    min-block-size: 28px;
    padding: var(--ui-space-4) var(--ui-space-6) var(--ui-space-4) calc(var(--ui-sidebar-tooltip-label-offset) + var(--ui-space-2));
    transform: translateY(-50%);
    border-radius: var(--ui-radius-8);
    background: var(--ui-color-bg-soft);
    pointer-events: none;
    white-space: nowrap;
    clip-path: inset(0 0 0 0 round var(--ui-radius-8));

    &__label {
      opacity: 1;
      transition: opacity 140ms ease-out 45ms;
    }

    &--rtl {
      padding: var(--ui-space-4) var(--ui-sidebar-tooltip-label-offset) var(--ui-space-4) var(--ui-space-6);
      transform: translate(-100%, -50%);
    }

    &--brand {
      background: var(--ui-color-brand-dark);
      color: var(--ui-color-bg-white);
    }

  }

  .ui-sidebar-pill-enter-active,
  .ui-sidebar-pill-leave-active {
    transition:
      clip-path 260ms cubic-bezier(0.16, 1, 0.3, 1),
      opacity 180ms ease-out;
  }

  .ui-sidebar-pill-enter-from,
  .ui-sidebar-pill-leave-to {
    opacity: 0;
    clip-path: inset(0 100% 0 var(--ui-sidebar-tooltip-label-offset) round var(--ui-radius-8));
  }

  .ui-sidebar-pill-enter-from .ui-sidebar-tooltip__label,
  .ui-sidebar-pill-leave-to .ui-sidebar-tooltip__label {
    opacity: 0;
    transition-delay: 0ms;
  }

  .ui-sidebar-tooltip--rtl.ui-sidebar-pill-enter-from,
  .ui-sidebar-tooltip--rtl.ui-sidebar-pill-leave-to {
    clip-path: inset(0 var(--ui-sidebar-tooltip-label-offset) 0 100% round var(--ui-radius-8));
  }

  .ui-sidebar-item--hover-pill > .ui-icon,
  .ui-sidebar-item--hover-pill > .ui-avatar,
  .ui-sidebar-group__toggle--hover-pill > .ui-icon {
    position: relative;
    z-index: 1001;
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar-pill-enter-active,
    .ui-sidebar-pill-leave-active,
    .ui-sidebar-tooltip,
    .ui-sidebar-tooltip__label {
      transition-duration: 0.01ms;
      transition-delay: 0ms;
    }
  }
}
</style>
