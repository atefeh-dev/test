<script setup lang="ts">
/**
 * The secondary sidebar (submenu). It stays mounted and animates only its own width, so opening
 * and closing can be reversed at any moment without remounting. The content keeps its full width
 * the whole time and is clipped, so nothing reflows while the panel moves.
 */
withDefaults(defineProps<{ open?: boolean }>(), { open: true })
</script>

<template>
  <div class="ui-sidebar-panel" :class="{ 'ui-sidebar-panel--open': open }" :inert="!open">
    <div class="ui-sidebar-panel__content">
      <div v-if="$slots.header" class="ui-sidebar-panel__header">
        <slot name="header" />
      </div>
      <div class="ui-sidebar-panel__menu"><slot /></div>
      <slot name="footer" />
    </div>
  </div>
</template>

<style lang="scss">
@layer ui.components {
  .ui-sidebar-panel {
    --ui-sidebar-item-icon: var(--ui-color-icon-strong);
    --ui-sidebar-section-inset: 0;

    flex: none;
    inline-size: 0;
    block-size: 100%;
    overflow: clip;
    transition: inline-size var(--ui-motion-duration-expand) var(--ui-motion-ease-standard);

    &--open {
      inline-size: var(--ui-layout-submenu-width);
    }

    &__content {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-12);
      inline-size: var(--ui-layout-submenu-width);
      block-size: 100%;
      padding: var(--ui-space-14);
      // Like the rail, the panel has a border only on its end edge. It is clipped with the width.
      border: 0;
      border-inline-end: var(--ui-stroke-sm) solid var(--ui-color-stroke-sub);

      .ui-sidebar-item .ui-icon {
        color: inherit;
      }
    }

    &__menu {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--ui-space-12);
      min-block-size: 0;
      overflow-y: auto;
      scrollbar-width: thin;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar-panel {
      transition-duration: var(--ui-motion-duration-reduced);
    }
  }
}
</style>
