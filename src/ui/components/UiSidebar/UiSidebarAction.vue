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
@use '../../styles/mixins';

@layer ui.components {
  .ui-sidebar-action {
    @include mixins.button-reset;

    display: block;
    flex: none;
    border-radius: var(--ui-radius-4);
    color: var(--ui-color-icon-soft);
    cursor: pointer;

    // The expand button is the footer's only action: it sits centered in the narrow rail.
    &--collapsed {
      align-self: center;
    }

    @include mixins.focus-ring;

    &:hover {
      color: var(--ui-color-icon-sub);
    }
  }
}
</style>
