<template>
  <ul class="ui-action-list">
    <slot />
  </ul>
</template>

<style lang="scss">
@layer ui.components {
  // Rows one under another with a hairline between them: 8px above it and 8px below it, as in the
  // Figma "Explore List". The line belongs to the list, so a row never draws its own.
  .ui-action-list {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;

    > * + * {
      position: relative;
      margin-block-start: calc(var(--ui-space-8) * 2);

      &::before {
        content: '';
        position: absolute;
        inset-block-start: calc(-1 * (var(--ui-space-8) + var(--ui-stroke-sm)));
        inset-inline: 0;
        block-size: var(--ui-stroke-sm);
        background: var(--ui-color-stroke-soft);
      }
    }
  }
}
</style>
