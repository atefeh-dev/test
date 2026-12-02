<script setup lang="ts">
import { UiIcon, type IconName } from '../UiIcon'
import { useCollapsed } from './context'

withDefaults(defineProps<{ icon: IconName; label: string; size?: number }>(), {
  size: 20,
})

const collapsed = useCollapsed()
</script>

<template>
  <button
    type="button"
    class="ui-sidebar-action"
    :class="{ 'ui-sidebar-action--collapsed': collapsed }"
    :aria-label="label"
  >
    <UiIcon :name="icon" :size="size" />
  </button>
</template>

<style lang="scss">
@layer ui.components {
  .ui-sidebar-action {
    display: block;
    flex: none;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--ui-radius-4);
    background: none;
    color: var(--ui-color-icon-soft);
    cursor: pointer;

    // The expand button is the footer's only action: it sits centered in the narrow rail.
    &--collapsed {
      align-self: center;
    }

    &:focus-visible {
      outline: 2px solid var(--ui-color-focus-ring);
      outline-offset: 2px;
    }

    &:hover {
      color: var(--ui-color-icon-sub);
    }
  }
}
</style>
