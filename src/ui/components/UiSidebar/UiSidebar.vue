<script setup lang="ts">
import { computed, provide } from 'vue'
import { collapsedKey, expandKey } from './context'

const props = withDefaults(
  defineProps<{
    /** Icon-only form (the narrow rail). */
    collapsed?: boolean
    /** Accessible name of the landmark. */
    label?: string
    /**
     * Neutral icons and grayscale avatars while something else holds the focus (an open
     * submenu). Resting icons turn soft; hover and the current page keep their own colors.
     */
    monochrome?: boolean
  }>(),
  { collapsed: false },
)

const emit = defineEmits<{
  /** The sidebar asks to open itself (a list or group was clicked in the narrow rail). */
  'update:collapsed': [collapsed: boolean]
}>()

provide(
  collapsedKey,
  computed(() => props.collapsed),
)
provide(expandKey, () => emit('update:collapsed', false))
</script>

<template>
  <aside
    class="ui-sidebar"
    :class="{
      'ui-sidebar--collapsed': collapsed,
      'ui-sidebar--monochrome': monochrome,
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
    // The only border: on the sidebar's end edge.
    border: 0;
    border-inline-end: var(--ui-stroke-sm) solid var(--ui-color-stroke-sub);
    overflow: clip;
    background: var(--ui-color-bg-weak);
    transition:
      inline-size var(--ui-motion-duration-expand) var(--ui-motion-ease-standard),
      padding-block-end var(--ui-motion-duration-expand) var(--ui-motion-ease-standard);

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
      // The collapsed rail's own padding: 14px on three sides, 18px at the bottom.
      padding-block-end: var(--ui-space-18);
      // Collapse eases out quickly, then settles gently. Expand keeps the established timing.
      transition:
        inline-size var(--ui-motion-duration-collapse) var(--ui-motion-ease-out),
        padding-block-end var(--ui-motion-duration-collapse) var(--ui-motion-ease-out);
    }

    // Collapsed rail: row avatars (Assign to Me) are black and white like the row icons.
    &--collapsed .ui-sidebar-item .ui-avatar {
      filter: grayscale(1);
    }

    // Neutral rail: no brand or strong colors at rest, grayscale images. Hover and the current
    // page are left out so their own colors still apply.
    &--monochrome {
      // Regular rows (Start Here, Notifications, ...) use icon/sub; list rows (Pinned) icon/soft.
      .ui-sidebar-item:not(:hover):not([aria-current='page']) {
        --_icon: var(--ui-color-icon-sub);
      }

      .ui-sidebar-item--list:not(:hover):not([aria-current='page']) {
        --_icon: var(--ui-color-icon-soft);
      }

      // Start Here reads like every other row here, label included.
      .ui-sidebar-item--brand:not(:hover):not([aria-current='page']) {
        color: var(--ui-color-text-sub);
      }

      // Row avatars only: the footer's profile avatar keeps its colors.
      :is(.ui-sidebar-item .ui-avatar, .ui-sidebar-switcher__leading) {
        mix-blend-mode: luminosity;
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar {
      transition-duration: var(--ui-motion-duration-reduced);
    }
  }
}
</style>
