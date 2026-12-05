<script setup lang="ts">
import { UiIcon, type IconName } from '../UiIcon'
import { useCollapsed } from './context'
import UiSidebarTooltip from './UiSidebarTooltip.vue'
import { useRailTooltip } from './useRailTooltip'

/**
 * An icon-only button for the sidebar's footer (sign out, administration, ...). It draws the
 * `duotone` glyph on hover, focus and while `active`, and names itself with the rail's label
 * pill when the sidebar is collapsed. `label` is both its accessible name and the pill's text.
 */
defineProps<{ icon: IconName; label: string; active?: boolean }>()
// The root is the button plus its teleported pill, so attributes and listeners go to the button.
defineOptions({ inheritAttrs: false })

const collapsed = useCollapsed()
const { hovered, target, onEnter, onLeave } = useRailTooltip()
</script>

<template>
  <button
    v-bind="$attrs"
    type="button"
    class="ui-sidebar-icon-button"
    :class="{ 'ui-sidebar-icon-button--active': active }"
    :aria-label="label"
    :aria-pressed="active === undefined ? undefined : active"
    :data-ui-sidebar-pill-host="collapsed && hovered ? '' : undefined"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
    @focusin="onEnter"
    @focusout="onLeave"
  >
    <UiIcon :name="icon" :weight="active || hovered ? 'duotone' : 'regular'" />
  </button>
  <UiSidebarTooltip :label="label" :target="target" :visible="collapsed && hovered" />
</template>

<style lang="scss">
@layer ui.components {
  .ui-sidebar-icon-button {
    display: grid;
    flex: none;
    place-items: center;
    box-sizing: border-box;
    inline-size: var(--ui-icon-button-size);
    block-size: var(--ui-icon-button-size);
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--ui-radius-4);
    background: transparent;
    --_icon: var(--ui-color-icon-soft);

    color: var(--_icon);
    transition: color var(--ui-motion-duration-fast) ease;
    cursor: pointer;

    .ui-icon {
      inline-size: var(--ui-icon-size-medium);
      block-size: var(--ui-icon-size-medium);
    }

    &:hover,
    &:focus-visible,
    &--active {
      --_icon: var(--ui-color-icon-strong);
    }

    &:focus-visible {
      outline: 2px solid var(--ui-color-focus-ring);
      outline-offset: 2px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar-icon-button {
      transition-duration: 0.01ms;
    }
  }
}
</style>
