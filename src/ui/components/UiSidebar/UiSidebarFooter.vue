<script setup lang="ts">
import { useCollapsed } from './context'

const collapsed = useCollapsed()
</script>

<template>
  <div v-if="!collapsed" class="ui-sidebar-footer">
    <slot name="brand" />
    <span class="ui-sidebar-footer__note"><slot /></span>
  </div>
</template>

<style lang="scss">
@use '../../styles/typography';

@layer ui.components {
  .ui-sidebar-footer {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    padding: var(--ui-space-6);

    &__note {
      color: var(--ui-color-text-disabled);
      white-space: nowrap;
      @include typography.text('paragraph-x-small');
    }
  }
}
</style>
