<script setup lang="ts">
import { useId } from 'vue'
import { UiIcon, type IconName } from '../UiIcon'
import { UiVisuallyHidden } from '../UiVisuallyHidden'
import { useCollapsed, useExpandSidebar } from './context'
import UiSidebarTooltip from './UiSidebarTooltip.vue'
import { useRailTooltip } from './useRailTooltip'

defineProps<{ icon: IconName; label: string }>()

const open = defineModel<boolean>('open', { default: false })
const collapsed = useCollapsed()
const expandSidebar = useExpandSidebar()
const bodyId = useId()
const { hovered, target, onEnter, onLeave } = useRailTooltip()
const toggle = () => {
  if (collapsed.value) expandSidebar()
  else open.value = !open.value
}
</script>

<template>
  <div class="ui-sidebar-group" :class="{ 'ui-sidebar-group--collapsed': collapsed }">
    <div class="ui-sidebar-group__header">
      <button
        type="button"
        class="ui-sidebar-group__toggle"
        :class="{ 'ui-sidebar-group__toggle--hover-pill': collapsed && hovered }"
        :aria-expanded="collapsed ? false : open"
        :aria-controls="collapsed ? undefined : bodyId"
        @mouseenter="onEnter"
        @mouseleave="onLeave"
        @focusin="onEnter"
        @focusout="onLeave"
        @click="toggle"
      >
        <UiIcon :name="icon" :size="18" />
        <UiVisuallyHidden v-if="collapsed">{{ label }}</UiVisuallyHidden>
        <template v-else>
          <span class="ui-sidebar-group__label">{{ label }}</span>
          <UiIcon v-if="open" class="ui-sidebar-group__caret" name="caret-down" :size="10" />
          <UiIcon v-else name="caret-right" :size="10" />
        </template>
      </button>
      <div v-if="$slots.actions && !collapsed" class="ui-sidebar-group__actions">
        <slot name="actions" />
      </div>
    </div>
    <div v-if="open && !collapsed" :id="bodyId" class="ui-sidebar-group__body">
      <slot />
    </div>
    <UiSidebarTooltip
      :label="label"
      :target="target"
      :visible="collapsed && hovered"
    />
  </div>
</template>

<style lang="scss">
@use '../../styles/typography';

@layer ui.components {
  .ui-sidebar-group {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--ui-space-8);
    padding-block: var(--ui-space-4);
    padding-inline: var(--ui-space-7) var(--ui-space-8);
    overflow: clip;
    border-radius: var(--ui-radius-8);
    color: var(--ui-color-icon-soft);

    &--collapsed {
      inline-size: 100%;
    }

    &__header {
      display: flex;
      align-items: center;
      justify-content: space-between;

      &:hover .ui-sidebar-group__actions,
      &:focus-within .ui-sidebar-group__actions {
        opacity: 1;
        pointer-events: auto;
      }
    }

    &__toggle {
      display: flex;
      align-items: center;
      gap: var(--ui-space-7);
      margin: 0;
      padding: 0;
      border: 0;
      background: none;
      // The rail's label pill reads this to match the icon's color.
      --_icon: var(--ui-color-icon-soft);

      color: var(--ui-color-text-soft);
      text-align: start;
      cursor: pointer;
      @include typography.text('label-x-small');

      &:hover:not(:disabled),
      &:focus-visible {
        --_icon: var(--ui-color-icon-sub);

        color: var(--ui-color-text-sub);

        .ui-icon {
          color: var(--_icon);
        }
      }

      &:focus-visible {
        outline: 2px solid var(--ui-color-focus-ring);
        outline-offset: 2px;
      }
    }

    &__label {
      white-space: nowrap;
    }

    &__caret {
      margin-inline-start: 1px;
    }

    &__actions {
      display: flex;
      flex: none;
      align-items: center;
      gap: var(--ui-space-6);
      color: var(--ui-color-icon-soft);
      opacity: 0;
      pointer-events: none;
      transition: opacity var(--ui-motion-duration-fast) ease;

      .ui-sidebar-action {
        color: var(--ui-color-icon-soft);

        &:hover,
        &:focus-visible {
          color: var(--ui-color-icon-sub);

          .ui-icon {
            color: var(--ui-color-icon-sub);
          }
        }
      }
    }

    &__body {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-2);
      padding-inline-start: var(--ui-space-24);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar-group__actions {
      transition-duration: 0.01ms;
    }
  }
}
</style>
