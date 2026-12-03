<script setup lang="ts">
import { useCollapsed } from './context'

withDefaults(defineProps<{ variant?: 'items' | 'primary' | 'lists' | 'account'; as?: string }>(), {
  variant: 'items',
  as: 'div',
})
const collapsed = useCollapsed()
</script>

<template>
  <component
    :is="as"
    :class="[
      'ui-sidebar-section',
      `ui-sidebar-section--${variant}`,
      { 'ui-sidebar-section--collapsed': collapsed },
    ]"
  >
    <slot />
  </component>
</template>

<style lang="scss">
@layer ui.components {
  .ui-sidebar-section {
    display: flex;
    flex: none;
    flex-direction: column;
    inline-size: 100%;

    &--items {
      gap: var(--ui-space-4);
      padding: var(--ui-sidebar-section-inset, var(--ui-space-2));
    }

    &--primary {
      gap: var(--ui-space-4);
      padding: var(--ui-sidebar-section-inset, var(--ui-space-2));
      margin-block-end: calc(var(--ui-space-10) - var(--ui-space-14));
    }

    &--lists {
      gap: var(--ui-space-16);
    }

    // Entries pinned to the bottom of the rail (the account), with no inset around them.
    &--account {
      gap: var(--ui-space-4);
    }

    &--collapsed {
      align-items: center;
    }
  }
}
</style>
