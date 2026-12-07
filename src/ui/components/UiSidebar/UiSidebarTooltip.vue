<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  label: string
  target: HTMLElement | null
  visible: boolean
}>()

// The pill grows out of the row's icon: it starts RAIL_OVERLAP before the icon and the label
// starts ICON_GAP after it. Keep in step with the row's padding (`--ui-space-4`).
const RAIL_OVERLAP = 4
const ICON_GAP = 4
const DEFAULT_ICON_SIZE = 20

const rtl = computed(() =>
  Boolean(props.target && getComputedStyle(props.target).direction === 'rtl'),
)
// The pill is teleported out of the rail, so it copies the row label's type from the row. Its color
// is the icon's (`--_icon`, which a hovered part has already switched), so text and icon always match.
const TYPE_SOURCE = '.ui-sidebar-item__label, .ui-sidebar-group__label, .ui-sidebar-group__toggle'
const typography = computed(() => {
  if (!props.target) return undefined

  const color = getComputedStyle(props.target).getPropertyValue('--_icon').trim()
  const source = props.target.matches(TYPE_SOURCE)
    ? props.target
    : props.target.querySelector<HTMLElement>(TYPE_SOURCE)
  // Targets without a label (icon buttons, the avatar) get the pill's own default type.
  if (!source) return color ? { color } : undefined

  const style = getComputedStyle(source)

  return {
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
    color: color || style.color,
  }
})
const layout = computed(() => {
  if (!props.target) return undefined

  const rect = props.target.getBoundingClientRect()
  const iconRect = props.target
    .querySelector<HTMLElement>('.ui-icon, .ui-avatar')
    ?.getBoundingClientRect()
  const iconStart = iconRect?.left ?? rect.left
  const iconEnd = iconRect?.right ?? rect.right
  const iconSize = iconRect?.width ?? DEFAULT_ICON_SIZE

  return {
    top: `${rect.top + rect.height / 2}px`,
    left: `${rtl.value ? iconEnd + RAIL_OVERLAP : iconStart - RAIL_OVERLAP}px`,
    '--ui-sidebar-tooltip-label-offset': `${RAIL_OVERLAP + iconSize + ICON_GAP}px`,
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="ui-sidebar-pill">
      <span
        v-if="visible && label && target"
        class="ui-sidebar-tooltip"
        :class="{ 'ui-sidebar-tooltip--rtl': rtl }"
        :style="[layout, typography]"
        aria-hidden="true"
      >
        <span class="ui-sidebar-tooltip__label">{{ label }}</span>
      </span>
    </Transition>
  </Teleport>
</template>

<style lang="scss">
@use '../../styles/typography';

@layer ui.components {
  .ui-sidebar-tooltip {
    position: fixed;
    z-index: 1000;
    display: flex;
    align-items: center;
    inline-size: max-content;
    max-inline-size: min(
      var(--ui-layout-sidebar-label-max-width),
      calc(100vw - 2 * var(--ui-space-16))
    );
    min-block-size: var(--ui-layout-sidebar-row-height);
    // The icon's side is the label offset. The text's side is as far from its edge as the icon's
    // drawn glyph is from the pill's edge: the 4px overlap plus the ~3px built into the glyph.
    --_text-edge: var(--ui-space-7);

    padding: var(--ui-space-4) var(--_text-edge) var(--ui-space-4)
      var(--ui-sidebar-tooltip-label-offset);
    transform: translateY(-50%);
    border-radius: var(--ui-radius-8);
    background: var(--ui-color-bg-soft);
    color: var(--ui-color-text-sub);
    pointer-events: none;
    white-space: nowrap;
    @include typography.text('label-x-small');
    clip-path: inset(0 0 0 0 round var(--ui-radius-8));

    &__label {
      opacity: 1;
      transition: opacity var(--ui-motion-duration-fast) ease-out 45ms;
    }

    &--rtl {
      padding: var(--ui-space-4) var(--ui-sidebar-tooltip-label-offset) var(--ui-space-4)
        var(--_text-edge);
      transform: translate(-100%, -50%);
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
  // Any other trigger marks itself with `data-ui-sidebar-pill-host` while its pill is shown.
  [data-ui-sidebar-pill-host] > .ui-icon,
  [data-ui-sidebar-pill-host] > .ui-avatar,
  .ui-sidebar-group__toggle--hover-pill > .ui-icon {
    position: relative;
    z-index: 1001;
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar-pill-enter-active,
    .ui-sidebar-pill-leave-active,
    .ui-sidebar-tooltip,
    .ui-sidebar-tooltip__label {
      transition-duration: var(--ui-motion-duration-reduced);
      transition-delay: 0ms;
    }
  }
}
</style>
