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
@use '../../styles/functions' as *;
@use '../../styles/mixins';
@use '../../styles/typography';

@layer ui.components {
  .ui-sidebar-switcher {
    @include mixins.button-reset;

    display: flex;
    flex: none;
    align-items: center;
    gap: var(--ui-space-6);
    overflow: clip;
    border-radius: var(--ui-radius-8);
    color: var(--ui-color-text-strong);
    cursor: pointer;
    @include typography.text('label-compact');

    @include mixins.focus-ring;

    .ui-icon {
      margin-inline-start: 1px;
      color: var(--ui-color-icon-strong);
    }

    &__leading {
      display: block;
      flex: none;
      inline-size: px-to-rem(20);
      block-size: px-to-rem(20);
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
