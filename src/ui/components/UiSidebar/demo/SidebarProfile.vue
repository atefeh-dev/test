<script setup lang="ts">
import { ref } from 'vue'
import { UiAvatar } from '../../UiAvatar'
import { UiIcon } from '../../UiIcon'
import { useCollapsed } from '../context'
import avatar from './avatar.svg'

const collapsed = useCollapsed()
const signoutHovered = ref(false)
</script>

<template>
  <div class="sidebar-profile" :class="{ 'sidebar-profile--collapsed': collapsed }">
    <a class="sidebar-profile__identity" href="#profile" aria-label="MohammadAli Hariri, profile">
      <UiAvatar :src="avatar" alt="" size="medium" />
      <span v-if="!collapsed" class="sidebar-profile__details">
        <span class="sidebar-profile__name">MohammadAli Hariri</span>
        <span class="sidebar-profile__email">ali@zoonkan.com</span>
      </span>
    </a>
    <button
      v-if="!collapsed"
      class="sidebar-profile__signout"
      type="button"
      aria-label="Sign out"
      @mouseenter="signoutHovered = true"
      @mouseleave="signoutHovered = false"
      @focusin="signoutHovered = true"
      @focusout="signoutHovered = false"
    >
      <UiIcon name="sign-out" :size="24" :weight="signoutHovered ? 'duotone' : 'regular'" />
    </button>
  </div>
</template>

<style lang="scss">
@use '../../../styles/typography';

@layer ui.components {
  .sidebar-profile {
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--ui-space-10);
    min-inline-size: 0;
    padding: var(--ui-space-6);

    &--collapsed {
      justify-content: center;
      padding: 0;
    }

    &__identity {
      display: flex;
      flex: 1;
      align-items: center;
      gap: var(--ui-space-8);
      min-inline-size: 0;
      color: var(--ui-color-text-secondary);
      text-decoration: none;

      .ui-avatar {
        border-radius: var(--ui-radius-6);
      }

      &:focus-visible {
        outline: 2px solid var(--ui-color-focus-ring);
        outline-offset: 2px;
      }
    }

    &__details {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-inline-size: 0;
      @include typography.text('label-x-small');
    }

    &__name,
    &__email {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      @include typography.text('label-x-small');
    }

    &__name {
      color: var(--ui-color-text-sub);
    }

    &__email {
      color: var(--ui-color-text-soft);
    }

    &__signout {
      display: grid;
      flex: none;
      place-items: center;
      inline-size: 32px;
      block-size: 32px;
      padding: 0;
      border: 0;
      border-radius: var(--ui-radius-4);
      background: transparent;
      color: var(--ui-color-icon-soft);
      cursor: pointer;

      &:hover,
      &:focus-visible {
        color: var(--ui-color-icon-sub);
      }

      &:focus-visible {
        outline: 2px solid var(--ui-color-focus-ring);
        outline-offset: 2px;
      }
    }
  }
}
</style>
