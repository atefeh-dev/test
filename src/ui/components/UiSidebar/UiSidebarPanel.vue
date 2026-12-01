<template>
  <div class="ui-sidebar-panel">
    <div v-if="$slots.header" class="ui-sidebar-panel__header">
      <slot name="header" />
    </div>
    <div class="ui-sidebar-panel__menu"><slot /></div>
    <slot name="footer" />
  </div>
</template>

<style lang="scss">
@layer ui.components {
  .ui-sidebar-panel {
    --ui-sidebar-item-icon: var(--ui-color-icon-strong);
    --ui-sidebar-section-inset: 0;

    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--ui-space-12);
    inline-size: var(--ui-layout-submenu-width);
    block-size: 100%;
    padding-block: var(--ui-space-14);
    padding-inline: var(--ui-space-14);

    &__menu {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--ui-space-10);
      min-block-size: 0;
      overflow-y: auto;
      scrollbar-width: thin;
    }
  }
}
</style>
