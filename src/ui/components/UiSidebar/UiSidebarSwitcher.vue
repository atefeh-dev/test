<script setup lang="ts">
import { UiIcon } from '../UiIcon'
import { UiVisuallyHidden } from '../UiVisuallyHidden'
import { useCollapsed } from './context'

defineProps<{ label: string }>()

const collapsed = useCollapsed()
</script>

<template>
  <button
    type="button"
    class="ui-sidebar-switcher"
    :class="{ 'ui-sidebar-switcher--collapsed': collapsed }"
  >
    <span class="ui-sidebar-switcher__leading"><slot name="leading" /></span>
    <UiVisuallyHidden v-if="collapsed">{{ label }}</UiVisuallyHidden>
    <template v-else>
      <span class="ui-sidebar-switcher__label">{{ label }}</span>
      <UiIcon name="caret-up-down" :size="14" />
    </template>
  </button>
</template>

<style lang="scss">
@use '../../styles/typography';

@layer ui.components {
  .ui-sidebar-switcher {
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--ui-space-6);
    margin: 0;
    padding: 0;
    overflow: clip;
    border: 0;
    border-radius: var(--ui-radius-8);
    background: none;
    color: var(--ui-color-text-strong);
    cursor: pointer;
    @include typography.text('label-compact');

    &:focus-visible {
      outline: 2px solid var(--ui-color-focus-ring);
      outline-offset: 2px;
    }

    .ui-icon {
      margin-inline-start: 1px;
      color: var(--ui-color-icon-strong);
    }

    &__leading {
      display: block;
      flex: none;
      inline-size: 20px;
      block-size: 20px;
    }

    &__label {
      white-space: nowrap;
    }

    &--collapsed {
      margin-inline: auto;
    }
  }
}
</style>
