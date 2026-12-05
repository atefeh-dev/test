<script setup lang="ts">
import { computed, ref, useAttrs, type Component } from 'vue'
import { UiIcon, type IconName } from '../UiIcon'
import { useCollapsed, useExpandSidebar } from './context'
import type { UiSidebarItemVariant } from './types'
import UiSidebarTooltip from './UiSidebarTooltip.vue'
import { useRailTooltip } from './useRailTooltip'

const props = withDefaults(
  defineProps<{
    /** Element or component to render, for example a router link. Defaults to `a` with an `href`, else `button`. */
    as?: string | Component
    variant?: UiSidebarItemVariant
    tone?: 'default' | 'brand'
    /** Visual state for a selected row. */
    active?: boolean
    disabled?: boolean
    icon?: IconName
    /** Pushes the trailing content to the end of the row instead of placing it after the label. */
    spread?: boolean
  }>(),
  { variant: 'product', tone: 'default', spread: false, active: false, disabled: false },
)

defineOptions({ inheritAttrs: false })

// Rows whose label already says everything, or that have their own collapsed form, show no pill.
const WITHOUT_TOOLTIP: UiSidebarItemVariant[] = ['profile', 'account']

const attrs = useAttrs()
const collapsed = useCollapsed()
const expandSidebar = useExpandSidebar()
const { hovered, target, onEnter, onLeave } = useRailTooltip()
const label = ref<HTMLElement>()

// `attrs` is not reactive, so this is a function (re-read on every render), not a computed.
const tag = () => props.as ?? (attrs.href ? 'a' : 'button')
const iconSize = computed(() => (props.variant === 'list' || props.variant === 'nested' ? 18 : 20))
const iconWeight = computed(() =>
  props.active || ((props.variant === 'nested' || props.variant === 'account') && hovered.value)
    ? 'duotone'
    : 'regular',
)
const showsTooltip = computed(
  () =>
    collapsed.value && hovered.value && !props.disabled && !WITHOUT_TOOLTIP.includes(props.variant),
)
const onClick = (event: MouseEvent) => {
  if (props.disabled) {
    event.preventDefault()
  } else if (props.variant === 'list') {
    // A list row only opens the sidebar: it never navigates, collapsed or not.
    event.preventDefault()
    if (collapsed.value) expandSidebar()
  }
}
</script>

<template>
  <component
    :is="tag()"
    v-bind="attrs"
    :type="tag() === 'button' ? 'button' : undefined"
    :disabled="tag() === 'button' ? disabled : undefined"
    :aria-disabled="disabled ? 'true' : undefined"
    :aria-current="active ? 'page' : undefined"
    :class="[
      'ui-sidebar-item',
      `ui-sidebar-item--${variant}`,
      {
        'ui-sidebar-item--hover-pill': collapsed && hovered,
        'ui-sidebar-item--brand': tone === 'brand',
        'ui-sidebar-item--spread': spread,
        'ui-sidebar-item--collapsed': collapsed,
        'ui-sidebar-item--disabled': disabled,
      },
    ]"
    @click="onClick"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
    @focusin="onEnter"
    @focusout="onLeave"
  >
    <slot name="icon"><UiIcon v-if="icon" :name="icon" :size="iconSize" :weight="iconWeight" /></slot>
    <span ref="label" class="ui-sidebar-item__label"><slot /></span>
    <span v-if="$slots.trailing && !collapsed" class="ui-sidebar-item__trailing">
      <slot name="trailing" />
    </span>
    <UiIcon
      v-if="variant === 'nested' && !collapsed"
      class="ui-sidebar-item__hover-caret"
      name="caret-right"
      :size="10"
      aria-hidden="true"
    />
  </component>
  <UiSidebarTooltip
    :label="label?.textContent?.trim() ?? ''"
    :target="target"
    :visible="showsTooltip"
  />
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
    transition:
      inline-size var(--ui-motion-duration-expand) var(--ui-motion-ease-standard),
      background-color var(--ui-motion-duration-fast) ease,
      color var(--ui-motion-duration-fast) ease;
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    @include typography.text('label-compact');

    &:focus-visible {
      outline: 2px solid var(--ui-color-focus-ring);
      outline-offset: -2px;
    }

    // The other variants define their own hover below.
    &--product:hover:not(:disabled):not([aria-disabled='true']) {
      --_icon: var(--ui-color-icon-sub);

      background: var(--ui-color-bg-soft);
      color: var(--ui-color-text-sub);
    }

    // Start Here: the handshake icon follows the label to purple on hover.
    &--brand.ui-sidebar-item--product:not(.ui-sidebar-item--collapsed):hover:not(:disabled):not([aria-disabled='true']) {
      --_icon: var(--ui-color-brand-primary);

      color: var(--ui-color-brand-primary);
    }

    &--list:hover:not(:disabled):not([aria-disabled='true']) {
      --_icon: var(--ui-color-icon-sub);

      background: transparent;
      color: var(--ui-color-text-sub);
    }

    &--nested:hover:not(:disabled):not([aria-disabled='true']) {
      --_icon: var(--ui-color-icon-strong);

      background: transparent;
      color: var(--ui-color-text-strong);

      .ui-sidebar-item__label {
        @include typography.text('label-x-small-emphasized');
      }

      .ui-sidebar-item__hover-caret {
        opacity: 1;
      }
    }

    &--nested:focus-visible {
      .ui-sidebar-item__hover-caret {
        opacity: 1;
      }
    }

    &[aria-current='page'] {
      --_icon: var(--ui-color-icon-sub);

      background: var(--ui-color-bg-soft);
      color: var(--ui-color-text-strong);
    }

    // A selected sub-list row (a record under Records): strong text and icon, no fill, and the
    // caret that hover shows stays visible.
    &--nested[aria-current='page'] {
      --_icon: var(--ui-color-text-strong);

      background: none;

      .ui-sidebar-item__hover-caret {
        opacity: 1;
      }
    }

    &--disabled,
    &:disabled,
    &[aria-disabled='true'] {
      color: var(--ui-color-text-disabled);
      cursor: not-allowed;
    }

    .ui-icon {
      color: var(--_icon);
    }

    &__label {
      flex: 0 1 auto;
      min-inline-size: 0;
      max-inline-size: var(--ui-layout-sidebar-label-max-width);
      overflow: hidden;
      white-space: nowrap;
      opacity: 1;
      transition:
        max-inline-size var(--ui-motion-duration-expand) var(--ui-motion-ease-standard),
        opacity var(--ui-motion-duration-fast) ease 70ms;
    }

    &__trailing {
      display: flex;
      flex: none;
      align-items: center;
      gap: inherit;
    }

    &__hover-caret {
      flex: none;
      opacity: 0;
      transition: opacity var(--ui-motion-duration-fast) ease;
    }

    &--spread &__trailing {
      margin-inline-start: auto;
    }

    // Start Here (expanded): the label has the icon's color. Hover and the current page are the same as
    // every other row, because those rules come from the variant and win over this one.
    // Only while the sidebar is expanded; the collapsed rail keeps the regular icon color.
    &--brand:not(.ui-sidebar-item--collapsed) {
      --_icon: var(--ui-color-brand-primary);

      color: var(--_icon);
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
      block-size: 22px;
      gap: var(--ui-space-7);
      padding-block: var(--ui-space-2);
      padding-inline: 0;
      @include typography.text('label-x-small');

      .ui-sidebar-item__label {
        flex: 0 1 auto;
      }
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
      color: var(--ui-color-text-sub);
      @include typography.text('label-compact');

      &:hover:not(:disabled):not([aria-disabled='true']) {
        --_icon: var(--ui-color-icon-strong);

        background: transparent;
        color: var(--ui-color-text-strong);
      }

      &[aria-current='page'] {
        --_icon: var(--ui-color-icon-strong);

        background: transparent;
        color: var(--ui-color-text-strong);
      }
    }

    // Icon-only form inside the narrow rail.
    &--collapsed {
      // Keep the row's leading edge and padding identical to the expanded rail.
      // Centering a 28px row during collapse makes its icon travel across the rail.
      inline-size: 100%;
      block-size: var(--ui-layout-sidebar-row-height);
      align-self: stretch;
      justify-content: flex-start;
      gap: var(--ui-space-6);
      padding: var(--ui-space-4);

      .ui-sidebar-item__label {
        max-inline-size: 0;
        opacity: 0;
        // Let the label fade before its width contracts so it never looks clipped.
        transition:
          max-inline-size 300ms var(--ui-motion-ease-out) 35ms,
          opacity 100ms ease-out;
      }

      transition:
        inline-size var(--ui-motion-duration-collapse) var(--ui-motion-ease-out),
        background-color var(--ui-motion-duration-fast) ease,
        color var(--ui-motion-duration-fast) ease;
    }

    // List rows have their own padding; their leading icons keep the expanded-state x position.
    &--collapsed.ui-sidebar-item--list {
      inline-size: 100%;
      block-size: 24px;
      align-self: stretch;
      justify-content: flex-start;
      gap: var(--ui-space-7);
      padding: var(--ui-space-4) var(--ui-space-6) var(--ui-space-4) var(--ui-space-7);
    }

    &--collapsed.ui-sidebar-item--account {
      display: flex;
      inline-size: 32px;
      block-size: 32px;
      box-sizing: border-box;
      align-self: center;
      align-items: center;
      justify-content: center;
      gap: var(--ui-space-6);
      padding: var(--ui-space-6);
      border: 1px solid var(--ui-color-stroke-soft);
      background: transparent;

      &:hover,
      &:focus-visible {
        background: transparent;
        border-color: var(--ui-color-stroke-sub);
      }

      .ui-sidebar-item__label {
        display: none;
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar-item,
    .ui-sidebar-item__label {
      transition-duration: 0.01ms;
      transition-delay: 0ms;
    }
  }
}
</style>
