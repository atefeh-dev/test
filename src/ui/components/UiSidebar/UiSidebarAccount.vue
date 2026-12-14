<script setup lang="ts">
import { UiAvatar } from '../UiAvatar'

defineProps<{
  name: string
  /** What the account is, for example its plan. Shown dimmer, after the name. */
  role?: string
  avatar?: string
}>()
</script>

<template>
  <div class="ui-sidebar-account">
    <UiAvatar :src="avatar" :name="name" size="small" />
    <span class="ui-sidebar-account__name">{{ name }}</span>
    <span v-if="role" class="ui-sidebar-account__role">{{ role }}</span>
  </div>
</template>

<style lang="scss">
@use '../../styles/typography';

@layer ui.components {
  // The head of the sidebar's submenu: who is signed in and what the account is.
  .ui-sidebar-account {
    display: flex;
    align-items: center;
    gap: var(--ui-space-6);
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
