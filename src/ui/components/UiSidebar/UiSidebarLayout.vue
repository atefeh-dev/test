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
  }
}
</style>
