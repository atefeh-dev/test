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
    overflow: clip;
    background: var(--ui-color-bg-weak);
    transition: inline-size 320ms cubic-bezier(0.4, 0, 0.2, 1);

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
      gap: var(--ui-space-14);
      min-block-size: 0;
      overflow-y: auto;
      scrollbar-width: thin;
    }

    &__footer {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-14);
    }

    // The Figma collapsed rail keeps 14px padding, leaving a 32px content column.
    &--collapsed {
      inline-size: var(--ui-layout-sidebar-width-collapsed);
      padding: var(--ui-space-14);
      // Collapse eases out quickly, then settles gently. Expand keeps the established timing.
      transition: inline-size 360ms cubic-bezier(0.22, 1, 0.36, 1);

      .ui-sidebar-header {
        justify-content: center;
        padding: var(--ui-space-6) 0;
      }

      .ui-sidebar-switcher {
        margin-inline: auto;
      }

      .ui-sidebar-section {
        align-items: center;
      }

      .ui-sidebar-item--collapsed {
        // Keep the row's leading edge and padding identical to the expanded rail.
        // Centering a 28px row during collapse makes its icon travel across the rail.
        inline-size: 100%;
        block-size: 28px;
        align-self: stretch;
        justify-content: flex-start;
        gap: var(--ui-space-6);
        padding: var(--ui-space-4);
      }

      // List rows (Pinned, Binders, Financials) have their own stretch rule; reset it
      // to the content column so their leading icons keep their expanded-state x position.
      .ui-sidebar-item--collapsed.ui-sidebar-item--list {
        inline-size: 100%;
        block-size: 24px;
        align-self: stretch;
        justify-content: flex-start;
        gap: var(--ui-space-7);
        padding: var(--ui-space-4) var(--ui-space-6) var(--ui-space-4) var(--ui-space-7);
      }

      .ui-sidebar-item--collapsed.ui-sidebar-item--account {
        inline-size: 32px;
        block-size: 32px;
        align-self: center;
        justify-content: flex-start;
        gap: var(--ui-space-6);
        padding: var(--ui-space-6);
      }

      .ui-sidebar-group {
        inline-size: 100%;
      }

      .ui-sidebar-divider {
        inline-size: 31px;
        block-size: 8px;
        margin-inline: auto;
      }
    }

    // The expand button is the footer's only action: it sits centered in the narrow rail.
    &--collapsed &__footer > .ui-sidebar-action {
      align-self: center;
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
