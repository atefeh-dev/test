<template>
  <svg
    class="ui-status-dot"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="8" cy="8" r="5" stroke-width="2" />
  </svg>
</template>

<style lang="scss">
@layer ui.components {
  .ui-status-dot {
    display: block;
    flex: none;

    circle {
      fill: var(--ui-color-bg-disabled);
      stroke: var(--ui-color-border-inverted);
    }
  }
}
</style>
