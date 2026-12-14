<script setup lang="ts">
import { UiIcon, type IconName } from '../UiIcon'
import { useCollapsed } from './context'
import UiSidebarTooltip from './UiSidebarTooltip.vue'
import { useRailTooltip } from './useRailTooltip'

/**
 * An icon-only button for the sidebar's footer (sign out, administration, ...). It draws the
 * regular-weight glyph in every state, and names itself with the rail's label
 * pill when the sidebar is collapsed. `label` is both its accessible name and the pill's text.
 */
withDefaults(defineProps<{ icon: IconName; label: string; active?: boolean }>(), {
  active: undefined,
})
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
    <UiIcon :name="icon" weight="regular" />
  </button>
  <UiSidebarTooltip :label="label" :target="target" :visible="collapsed && hovered" />
</template>

<style lang="scss">
@use '../../styles/mixins';

@layer ui.components {
  .ui-sidebar-icon-button {
    --_icon: var(--ui-color-icon-soft);

    @include mixins.button-reset;

    display: grid;
    flex: none;
    place-items: center;
    inline-size: var(--ui-icon-button-size);
    block-size: var(--ui-icon-button-size);
    border-radius: var(--ui-radius-4);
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

    @include mixins.focus-ring;
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar-icon-button {
      transition-duration: var(--ui-motion-duration-reduced);
    }
  }
}
</style>
