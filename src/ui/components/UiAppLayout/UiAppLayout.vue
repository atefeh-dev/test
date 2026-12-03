<template>
  <div class="ui-app-layout">
    <div v-if="$slots.banner" class="ui-app-layout__banner"><slot name="banner" /></div>
    <div v-if="$slots.header" class="ui-app-layout__header"><slot name="header" /></div>
    <slot name="sidebar" />
    <main class="ui-app-layout__content"><slot /></main>
  </div>
</template>

<style lang="scss">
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
}
</style>
