<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'items' | 'lists' | 'account'; as?: string }>(), {
  variant: 'items',
  as: 'div',
})
</script>

<template>
  <component :is="as" :class="['ui-sidebar-section', `ui-sidebar-section--${variant}`]">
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

    &--lists {
      gap: var(--ui-space-16);
    }

    // Entries pinned to the bottom of the rail (the account), with no inset around them.
    &--account {
      gap: var(--ui-space-4);
    }
  }
}
</style>
