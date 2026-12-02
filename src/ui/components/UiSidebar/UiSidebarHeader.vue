<script setup lang="ts">
import { useCollapsed } from './context'

const collapsed = useCollapsed()
</script>

<template>
  <div class="ui-sidebar-header" :class="{ 'ui-sidebar-header--collapsed': collapsed }">
    <slot />
    <div v-if="$slots.actions && !collapsed" class="ui-sidebar-header__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style lang="scss">
@layer ui.components {
  .ui-sidebar-header {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    padding: var(--ui-space-6);

    &__actions {
      display: flex;
      align-items: center;
      gap: var(--ui-space-6);
    }

    &--collapsed {
      justify-content: center;
      padding: var(--ui-space-6) 0;
    }
  }
}
</style>
