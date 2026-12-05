<script setup lang="ts">
import { UiAvatar } from '../../UiAvatar'
import { useCollapsed } from '../context'
import UiSidebarIconButton from '../UiSidebarIconButton.vue'
import UiSidebarTooltip from '../UiSidebarTooltip.vue'
import { useRailTooltip } from '../useRailTooltip'
import avatar from './avatar.svg'

withDefaults(defineProps<{ administrator?: boolean; managementActive?: boolean }>(), {
  administrator: false,
  managementActive: false,
})
const emit = defineEmits<{ management: [] }>()

const collapsed = useCollapsed()
const { hovered, target, onEnter, onLeave } = useRailTooltip()
</script>

<template>
  <div class="sidebar-profile" :class="{ 'sidebar-profile--collapsed': collapsed }">
    <a
      class="sidebar-profile__identity"
      href="#profile"
      aria-label="MohammadAli Hariri, profile"
      :data-ui-sidebar-pill-host="collapsed && hovered ? '' : undefined"
      @mouseenter="onEnter"
      @mouseleave="onLeave"
      @focusin="onEnter"
      @focusout="onLeave"
    >
      <UiAvatar :src="avatar" size="compact" />
      <span v-if="!collapsed" class="sidebar-profile__name">MohammadAli Hariri</span>
    </a>
    <UiSidebarTooltip label="Profile" :target="target" :visible="collapsed && hovered" />

    <div class="sidebar-profile__actions">
      <UiSidebarIconButton
        v-if="administrator"
        icon="gear"
        label="Administrator"
        :active="managementActive"
        @click="emit('management')"
      />
      <UiSidebarIconButton icon="sign-out" label="Exit" />
    </div>
  </div>
</template>

<style lang="scss">
@use '../../../styles/typography';

@layer ui.components {
  .sidebar-profile {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    gap: var(--ui-space-12);
    padding: var(--ui-space-4);
    min-inline-size: 0;

    // Rail: gear, exit, then the avatar, stacked and centered.
    &--collapsed {
      flex-direction: column-reverse;
      justify-content: center;
      gap: var(--ui-space-14);
    }

    &__identity {
      display: flex;
      flex: 0 1 var(--ui-layout-sidebar-profile-width);
      align-items: center;
      gap: var(--ui-space-12);
      box-sizing: border-box;
      inline-size: var(--ui-layout-sidebar-profile-width);
      max-inline-size: 100%;
      min-inline-size: 0;
      min-block-size: var(--ui-layout-sidebar-profile-height);
      border-radius: 0;
      color: var(--ui-color-text-sub);
      text-decoration: none;

      .ui-avatar {
        border-radius: var(--ui-radius-6);
      }

      &:focus-visible {
        outline: 2px solid var(--ui-color-focus-ring);
        outline-offset: 2px;
      }
    }

    &--collapsed &__identity {
      flex: none;
      padding: 0;
      inline-size: var(--ui-avatar-size-compact);
    }

    &__name {
      flex: 1;
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--ui-color-text-sub);
      @include typography.text('label-x-small');
    }

    // Administrator sits right next to Exit, with the 4px between small controls.
    &__actions {
      display: flex;
      flex: none;
      align-items: center;
      gap: var(--ui-space-4);
    }

    &--collapsed &__actions {
      flex-direction: column;
      gap: var(--ui-space-14);
    }
  }
}
</style>
