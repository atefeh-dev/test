<script setup lang="ts">
import { computed, useAttrs, type Component } from 'vue'
import { UiIcon, type IconName } from '../UiIcon'
import { UiVisuallyHidden } from '../UiVisuallyHidden'
import { useCollapsed } from './context'

const props = withDefaults(
  defineProps<{
    /** Element or component to render, for example a router link. Defaults to `a` with an `href`, else `button`. */
    as?: string | Component
    variant?: 'product' | 'list' | 'nested' | 'profile' | 'account'
    tone?: 'default' | 'brand'
    /** Icon color. The design uses both: the standard `sub` and the darker `strong`. */
    iconTone?: 'sub' | 'strong'
    icon?: IconName
    /** Pushes the trailing content to the end of the row instead of placing it after the label. */
    spread?: boolean
  }>(),
  { variant: 'product', tone: 'default', iconTone: 'sub', spread: false },
)

const attrs = useAttrs()
const collapsed = useCollapsed()

// `attrs` is not reactive, so this is a function (re-read on every render), not a computed.
const tag = () => props.as ?? (attrs.href ? 'a' : 'button')
const iconSize = computed(() => (props.variant === 'list' || props.variant === 'nested' ? 18 : 20))
</script>

<template>
  <component
    :is="tag()"
    :type="tag() === 'button' ? 'button' : undefined"
    :class="[
      'ui-sidebar-item',
      `ui-sidebar-item--${variant}`,
      {
        'ui-sidebar-item--brand': tone === 'brand',
        'ui-sidebar-item--icon-strong': iconTone === 'strong',
        'ui-sidebar-item--spread': spread,
        'ui-sidebar-item--collapsed': collapsed,
      },
    ]"
  >
    <slot name="icon"><UiIcon v-if="icon" :name="icon" :size="iconSize" /></slot>
    <UiVisuallyHidden v-if="collapsed"><slot /></UiVisuallyHidden>
    <span v-else class="ui-sidebar-item__label"><slot /></span>
    <span v-if="$slots.trailing && !collapsed" class="ui-sidebar-item__trailing">
      <slot name="trailing" />
    </span>
  </component>
</template>

<style lang="scss">
@use '../../styles/typography';

@layer ui.components {
  .ui-sidebar-item {
    --_icon: var(--ui-sidebar-item-icon, var(--ui-color-icon-sub));

    display: flex;
    flex: none;
    align-items: center;
    gap: var(--ui-space-6);
    inline-size: 100%;
    margin: 0;
    padding: var(--ui-space-4);
    overflow: clip;
    border: 0;
    border-radius: var(--ui-radius-8);
    background: none;
    color: var(--ui-color-text-sub);
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    @include typography.text('label-compact');

    &:focus-visible {
      outline: 2px solid var(--ui-color-focus-ring);
      outline-offset: -2px;
    }

    &[aria-current='page'] {
      background: var(--ui-color-bg-soft);
      color: var(--ui-color-text-strong);
    }

    .ui-icon {
      color: var(--_icon);
    }

    &__label {
      min-inline-size: 0;
      overflow-wrap: anywhere;
    }

    &__trailing {
      display: flex;
      flex: none;
      align-items: center;
      gap: inherit;
    }

    &--spread &__trailing {
      margin-inline-start: auto;
    }

    &--brand {
      --_icon: var(--ui-color-brand-primary);

      color: var(--ui-color-brand-primary);
    }

    &--icon-strong {
      --_icon: var(--ui-color-icon-strong);
    }

    // Inline trailing content (not pushed to the end) sits 1px further from the label.
    &--product:not(.ui-sidebar-item--spread) &__trailing {
      margin-inline-start: 1px;
    }

    &--list {
      --_icon: var(--ui-color-icon-soft);

      gap: var(--ui-space-7);
      padding-block: var(--ui-space-4);
      padding-inline: var(--ui-space-7) var(--ui-space-6);
      color: var(--ui-color-text-soft);
      @include typography.text('label-x-small');
    }

    &--nested {
      gap: var(--ui-space-7);
      padding-block: var(--ui-space-2);
      padding-inline: 0;
      @include typography.text('label-x-small');
    }

    &--profile {
      padding-block: var(--ui-space-6);
      @include typography.text('label-x-small');

      .ui-sidebar-item__label {
        flex: 1;
      }

      .ui-sidebar-item__trailing {
        color: var(--ui-color-text-soft);
      }
    }

    &--account {
      padding: var(--ui-space-6);
    }

    // Icon-only form inside the narrow rail.
    &--collapsed {
      --_icon: var(--ui-color-icon-soft);

      inline-size: auto;
      align-self: flex-start;
    }

    &--collapsed.ui-sidebar-item--list {
      align-self: stretch;
      justify-content: center;
    }

    &--collapsed.ui-sidebar-item--account {
      --_icon: var(--ui-color-icon-sub);

      background: var(--ui-color-bg-white);
      box-shadow: inset 0 0 0 1px var(--ui-color-stroke-soft);
    }
  }
}
</style>
