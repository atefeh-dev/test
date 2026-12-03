<script setup lang="ts">
import { computed, provide } from 'vue'
import { collapsedKey } from './context'

const props = withDefaults(
  defineProps<{
    /** Icon-only form (the narrow rail). */
    collapsed?: boolean
    /** Accessible name of the landmark. */
    label?: string
    /** Apply the administrator rail's monochrome image treatment while collapsed. */
    monochromeWhenCollapsed?: boolean
  }>(),
  { collapsed: false },
)

provide(
  collapsedKey,
  computed(() => props.collapsed),
)
</script>

<template>
  <aside
    class="ui-sidebar"
    :class="{
      'ui-sidebar--collapsed': collapsed,
      'ui-sidebar--monochrome-collapsed': collapsed && monochromeWhenCollapsed,
    }"
    :aria-label="label"
  >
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
    padding-block-end: var(--ui-space-20);
    border-inline-end: 1px solid var(--ui-color-stroke-sub);
    overflow: clip;
    background: var(--ui-color-bg-weak);
    transition: inline-size 320ms cubic-bezier(0.4, 0, 0.2, 1);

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

    // The Figma collapsed rail is 60px: 14px padding and the 1px border leave a 31px content column,
    // with a 10px gap between its blocks.
    &--collapsed {
      inline-size: var(--ui-layout-sidebar-width-collapsed);
      // Collapse eases out quickly, then settles gently. Expand keeps the established timing.
      transition: inline-size 360ms cubic-bezier(0.22, 1, 0.36, 1);

      .ui-sidebar-item .ui-icon,
      .ui-sidebar-group__toggle .ui-icon {
        color: var(--ui-color-icon-soft);
      }

      .ui-sidebar-item--brand .ui-icon {
        color: var(--ui-color-icon-soft) !important;
      }
    }

    &--collapsed &__menu {
      gap: var(--ui-space-10);
    }

    // Administrator references use grayscale avatars and workspace tiles in the narrow rail.
    &--monochrome-collapsed :is(.ui-avatar, .ui-sidebar-switcher__leading) {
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
