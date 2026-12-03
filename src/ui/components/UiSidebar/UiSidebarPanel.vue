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

    .ui-sidebar-item .ui-icon {
      color: inherit;
    }

    &__menu {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--ui-space-12);
      min-block-size: 0;
      overflow-y: auto;
      scrollbar-width: thin;
    }
  }

  // Opening and closing the panel animates its width: wrap it in `<Transition name="ui-sidebar-panel">`.
  .ui-sidebar-panel-enter-active,
  .ui-sidebar-panel-leave-active {
    overflow: clip;
    transition:
      inline-size 280ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 160ms ease-out;
  }

  .ui-sidebar-panel-enter-from,
  .ui-sidebar-panel-leave-to {
    inline-size: 0;
    opacity: 0;
  }

  .ui-sidebar-panel-enter-to,
  .ui-sidebar-panel-leave-from {
    inline-size: var(--ui-layout-submenu-width);
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar-panel-enter-active,
    .ui-sidebar-panel-leave-active {
      transition-duration: 0.01ms;
    }
  }
}
</style>
