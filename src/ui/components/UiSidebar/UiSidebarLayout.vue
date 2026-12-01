<template>
  <div class="ui-sidebar-layout"><slot /></div>
</template>

<style lang="scss">
@layer ui.components {
  .ui-sidebar-layout {
    position: relative;
    display: flex;
    flex: none;
    inline-size: max-content;
    block-size: 100%;
    overflow: clip;
    background: var(--ui-color-bg-weak);

    &::after {
      content: '';
      position: absolute;
      inset-block: 0;
      inset-inline-end: 0;
      inline-size: 1px;
      background: var(--ui-color-stroke-soft);
      pointer-events: none;
    }
  }
}
</style>
