<script setup lang="ts">
import { UiIcon, type IconName } from '../UiIcon'

withDefaults(defineProps<{ icon: IconName; label: string; size?: number }>(), {
  size: 20,
})
</script>

<template>
  <button type="button" class="ui-sidebar-action" :aria-label="label">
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

    &:focus-visible {
      outline: 2px solid var(--ui-color-focus-ring);
      outline-offset: 2px;
    }
  }
}
</style>
