<script setup lang="ts">
import { useAttrs, type Component } from 'vue'
import { UiAvatar } from '../UiAvatar'
import { useCollapsed } from './context'
import UiSidebarTooltip from './UiSidebarTooltip.vue'
import { useRailTooltip } from './useRailTooltip'

const props = defineProps<{
  /** Element or component to render, for example a router link. Defaults to `a` with an `href`, else `div`. */
  as?: string | Component
  name?: string
  /** The picture. Without one, the initials of the name are drawn. */
  avatar?: string
  /** The identity's accessible name, for example "Ali Hariri, profile". Defaults to the name. */
  label?: string
  /** The pill's text when the sidebar is collapsed. */
  pill?: string
}>()

defineOptions({ inheritAttrs: false })

const collapsed = useCollapsed()
const attrs = useAttrs()
const { hovered, target, onEnter, onLeave } = useRailTooltip()

// `attrs` is not reactive, so this is a function (re-read on every render), not a computed.
const tag = () => props.as ?? (attrs.href ? 'a' : 'div')
</script>

<template>
  <div class="ui-sidebar-profile" :class="{ 'ui-sidebar-profile--collapsed': collapsed }">
    <template v-if="name">
      <component
        :is="tag()"
        v-bind="attrs"
        class="ui-sidebar-profile__identity"
        :aria-label="label ?? name"
        :data-ui-sidebar-pill-host="collapsed && hovered ? '' : undefined"
        @mouseenter="onEnter"
        @mouseleave="onLeave"
        @focusin="onEnter"
        @focusout="onLeave"
      >
        <UiAvatar :src="avatar" :name="name" size="compact" />
        <span v-if="!collapsed" class="ui-sidebar-profile__name">{{ name }}</span>
      </component>
      <UiSidebarTooltip :label="pill ?? name" :target="target" :visible="collapsed && hovered" />
    </template>

    <div v-if="$slots.actions" class="ui-sidebar-profile__actions"><slot name="actions" /></div>
  </div>
</template>

<style lang="scss">
@use '../../styles/mixins';
@use '../../styles/typography';

@layer ui.components {
  // The signed-in user at the foot of the sidebar: avatar and name, then small icon buttons
  // (administration, exit). In the narrow rail it stacks: the buttons, then the avatar.
  .ui-sidebar-profile {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    gap: var(--ui-space-12);
    padding: var(--ui-space-4);
    min-inline-size: 0;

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

      @include mixins.focus-ring;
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

    // Administration sits right next to Exit, with the 4px between small controls.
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
