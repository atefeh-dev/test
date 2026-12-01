<template>
  <div class="ui-app-layout">
    <slot name="sidebar" />
    <main class="ui-app-layout__content"><slot /></main>
  </div>
</template>

<style lang="scss">
@layer ui.components {
  .ui-app-layout {
    display: flex;
    block-size: 100vh;
    block-size: 100dvh;

    // The page area is the Figma grid: a safe area on both sides and 12 columns with a gutter.
    // Whatever the sidebar takes, the columns share the rest, so a page only decides its span.
    &__content {
      display: grid;
      flex: 1;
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
