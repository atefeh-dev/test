<script setup lang="ts">
import { UiAvatar } from '../../UiAvatar'
import avatar from './avatar.svg'
</script>

<template>
  <div class="sidebar-admin-header">
    <UiAvatar :src="avatar" size="small" />
    <span class="sidebar-admin-header__name">Ali Hariri</span>
    <span class="sidebar-admin-header__role">Administrator</span>
  </div>
</template>

<style lang="scss">
@use '../../../styles/typography';

@layer ui.components {
  .sidebar-admin-header {
    display: flex;
    align-items: center;
    gap: var(--ui-space-6);
    box-sizing: border-box;
    inline-size: var(--ui-layout-sidebar-panel-header-width);
    max-inline-size: 100%;
    block-size: var(--ui-layout-sidebar-panel-header-height);
    min-inline-size: 0;
    padding: var(--ui-space-6) var(--ui-space-4);
    border-radius: var(--ui-radius-8);

    .ui-avatar {
      border-radius: var(--ui-radius-4);
    }

    &__name,
    &__role {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      @include typography.text('label-x-small');
    }

    &__name {
      flex: 1;
      min-inline-size: 0;
      color: var(--ui-color-text-sub);
    }

    &__role {
      flex: none;
      color: var(--ui-color-text-soft);
    }
  }
}
</style>
