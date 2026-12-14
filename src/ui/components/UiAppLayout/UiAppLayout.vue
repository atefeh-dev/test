<script setup lang="ts">
import { ref } from 'vue'
import { useLayoutSettle } from '../../composables/useLayoutSettle'

// Two columns (the sidebar beside the page) or one (both sidebars open on a narrow screen, so
// they stack above the page: see the styles). The switch is one frame, so the page and the
// submenu settle in with a soft fade instead of cutting.
const root = ref<HTMLElement>()

useLayoutSettle(root, {
  targets: () => [
    ...(root.value?.querySelectorAll<HTMLElement>(
      ':scope > .ui-app-layout__content, .ui-sidebar-panel',
    ) ?? []),
  ],
  arrangement: () =>
    root.value && getComputedStyle(root.value).gridTemplateColumns.split(' ').length > 1
      ? 'beside'
      : 'stacked',
})
</script>

<template>
  <div ref="root" class="ui-app-layout">
    <div v-if="$slots.banner" class="ui-app-layout__banner"><slot name="banner" /></div>
    <div v-if="$slots.header" class="ui-app-layout__header"><slot name="header" /></div>
    <slot name="sidebar" />
    <main class="ui-app-layout__content"><slot /></main>
  </div>
</template>

<style lang="scss">
@use '../../styles/functions' as *;

// Both sidebars are open: the expanded rail with the submenu panel open beside it. Together they
// take 272px and 264px, so on a narrow screen there is no room left for the page. A collapsed rail
// (60px) or a closed panel takes little, and keeps the sidebar beside the page.
$-both-open: '.ui-app-layout:has(.ui-sidebar-layout > .ui-sidebar:not(.ui-sidebar--collapsed) ~ .ui-sidebar-panel--open)';

// The widest screen on which the two sidebars no longer fit beside a page. 1024px leaves the page
// 488px even with both open, which the pages are built to fill (they answer to their own width).
$-stack-below: px-to-rem(1024);

@layer ui.components {
  // Three rows: the banner and the header (each only when given) across the full width, then the
  // sidebar beside the page. The sidebar takes its own width and the page takes the rest.
  .ui-app-layout {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-rows: auto auto minmax(0, 1fr);
    block-size: 100vh;
    block-size: 100dvh;

    > * {
      grid-row: 3;
    }

    &__banner {
      grid-row: 1;
      grid-column: 1 / -1;
    }

    &__header {
      grid-row: 2;
      grid-column: 1 / -1;
    }

    // The page area is the Figma grid: a safe area on both sides and 12 columns with a gutter.
    // Whatever the sidebar takes, the columns share the rest, so a page only decides its span.
    &__content {
      display: grid;
      grid-column: 2;
      grid-template-columns: repeat(var(--ui-layout-columns), minmax(0, 1fr));
      align-content: start;
      column-gap: var(--ui-layout-gutter);
      min-inline-size: 0;
      padding-block: var(--ui-layout-gutter);
      padding-inline: var(--ui-layout-safe-area);
      overflow: auto;

      // A page spans the whole grid unless it places itself with `grid-column`.
      > * {
        grid-column: 1 / -1;
      }
    }
  }

  // Both sidebars open on a narrow screen: they stack, the rail over the submenu, each as wide as
  // the screen, and the page goes under them at full width. One column replaces the two, and the
  // window scrolls as a whole (the page no longer scrolls inside a box beside the sidebars, which
  // would leave it a sliver of the height too). The header stays at the top of the screen.
  @media (max-width: #{$-stack-below}) {
    #{$-both-open} {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto auto auto minmax(0, 1fr);
      block-size: auto;
      min-block-size: 100vh;
      min-block-size: 100dvh;

      > .ui-app-layout__header {
        position: sticky;
        inset-block-start: 0;
        z-index: 1;
      }

      > .ui-sidebar-layout {
        grid-column: 1 / -1;
        flex-direction: column;
        inline-size: 100%;
        block-size: auto;

        // The rail and the panel each have a border on the end edge, which here is the edge
        // under them: they sit one over the other, so the line runs under each.
        > .ui-sidebar {
          inline-size: 100%;
          block-size: auto;
          // The footer was pushed to the bottom of a column as tall as the screen; it now follows
          // the menu, so it needs the space the column's height used to give it.
          gap: var(--ui-space-14);
          border-inline-end: 0;
          border-block-end: var(--ui-stroke-sm) solid var(--ui-color-stroke-sub);
        }

        > .ui-sidebar-panel {
          inline-size: 100%;
          block-size: auto;
        }

        > .ui-sidebar-panel > .ui-sidebar-panel__content {
          inline-size: 100%;
          block-size: auto;
          border-inline-end: 0;
          border-block-end: var(--ui-stroke-sm) solid var(--ui-color-stroke-sub);
        }

        // Their menus took the height left by the screen and scrolled inside it. Now the height is
        // their own, so they show everything and the window scrolls.
        .ui-sidebar__menu,
        .ui-sidebar-panel__menu {
          flex: none;
          overflow-y: visible;
        }
      }

      > .ui-app-layout__content {
        grid-row: 4;
        grid-column: 1 / -1;
        overflow: visible;
      }
    }
  }
}
</style>
