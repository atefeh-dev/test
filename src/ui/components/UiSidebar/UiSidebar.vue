<script setup lang="ts">
import { computed, provide } from 'vue'
import { collapsedKey } from './context'

const props = withDefaults(
  defineProps<{
    /** Icon-only form (the narrow rail). */
    collapsed?: boolean
    /** Accessible name of the landmark. */
    label?: string
  }>(),
  { collapsed: false },
)

provide(
  collapsedKey,
  computed(() => props.collapsed),
)
</script>

<template>
  <aside class="ui-sidebar" :class="{ 'ui-sidebar--collapsed': collapsed }" :aria-label="label">
    <div class="ui-sidebar__menu"><slot /></div>
    <div v-if="$slots.footer" class="ui-sidebar__footer">
      <slot name="footer" />
    </div>
  </aside>
</template>

<style lang="scss">
@layer ui.components {
  .ui-sidebar {
    position: relative;
    display: flex;
    flex: none;
    flex-direction: column;
    justify-content: space-between;
    inline-size: var(--ui-layout-sidebar-width);
    block-size: 100%;
    padding: var(--ui-space-14);
    overflow: clip;
    background: var(--ui-color-bg-weak);
    transition: inline-size 240ms cubic-bezier(0.2, 0.8, 0.2, 1);

    // The edge stroke is drawn over the box, so it never changes the layout width.
    &::after {
      content: '';
      position: absolute;
      inset-block: 0;
      inset-inline-end: 0;
      inline-size: 1px;
      background: var(--ui-color-stroke-sub);
      pointer-events: none;
    }

    &__menu {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--ui-space-10);
      min-block-size: 0;
      overflow-y: auto;
      scrollbar-width: thin;
    }

    &__footer {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-14);
    }

    // 80px rail: 24px on each side leaves the 32px icon column.
    &--collapsed {
      inline-size: var(--ui-layout-sidebar-width-collapsed);
      padding-inline: var(--ui-space-24);
    }

    &--collapsed &__menu {
      inline-size: 31px;
    }

    // The expand button is the footer's only action: it sits centered in the narrow rail.
    &--collapsed &__footer > .ui-sidebar-action {
      align-self: center;
    }

    // Imagery (avatars, workspace tiles) loses its color in the narrow rail.
    &--collapsed :is(.ui-avatar, .ui-sidebar-switcher__leading) {
      mix-blend-mode: luminosity;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar {
      transition-duration: 0.01ms;
    }
  }
}
</style>
