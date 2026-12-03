<script setup lang="ts">
import { computed, ref, useAttrs, type Component } from 'vue'
import { UiIcon, type IconName } from '../UiIcon'
import { useCollapsed } from './context'
import UiSidebarTooltip from './UiSidebarTooltip.vue'

const props = withDefaults(
  defineProps<{
    /** Element or component to render, for example a router link. Defaults to `a` with an `href`, else `button`. */
    as?: string | Component
    variant?: 'product' | 'list' | 'nested' | 'profile' | 'account'
    tone?: 'default' | 'brand'
    /** Visual state for a selected row. */
    active?: boolean
    disabled?: boolean
    /** Icon color. The design uses both: the standard `sub` and the darker `strong`. */
    iconTone?: 'sub' | 'strong'
    icon?: IconName
    /** Pushes the trailing content to the end of the row instead of placing it after the label. */
    spread?: boolean
  }>(),
  { variant: 'product', tone: 'default', iconTone: 'sub', spread: false, active: false, disabled: false },
)

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const collapsed = useCollapsed()
const hovered = ref(false)
const tooltipTarget = ref<HTMLElement | null>(null)
const tooltipLabel = ref('')

// `attrs` is not reactive, so this is a function (re-read on every render), not a computed.
const tag = () => props.as ?? (attrs.href ? 'a' : 'button')
const iconSize = computed(() => (props.variant === 'list' || props.variant === 'nested' ? 18 : 20))
const iconWeight = computed(() =>
  props.active || ((props.variant === 'nested' || props.variant === 'account') && hovered.value)
    ? 'duotone'
    : 'regular',
)
const onClick = (event: MouseEvent) => {
  if (props.disabled) event.preventDefault()
}
const onHover = (event: MouseEvent | FocusEvent) => {
  hovered.value = true
  const target = event.currentTarget as HTMLElement
  tooltipTarget.value = target
  tooltipLabel.value = target.querySelector('.ui-sidebar-item__label')?.textContent?.trim() ?? ''
}
const onLeave = () => {
  hovered.value = false
  tooltipTarget.value = null
  tooltipLabel.value = ''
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
    :style="collapsed ? { '--_icon': 'var(--ui-color-icon-soft)' } : undefined"
    @click="onClick"
    @mouseenter="onHover"
    @mouseleave="onLeave"
    @focusin="onHover"
    @focusout="onLeave"
    :class="[
      'ui-sidebar-item',
      `ui-sidebar-item--${variant}`,
      { 'ui-sidebar-item--hover-pill': collapsed && hovered },
      {
        'ui-sidebar-item--brand': tone === 'brand',
        'ui-sidebar-item--icon-strong': iconTone === 'strong',
        'ui-sidebar-item--spread': spread,
        'ui-sidebar-item--collapsed': collapsed,
        'ui-sidebar-item--disabled': disabled,
      },
    ]"
  >
    <slot name="icon"><UiIcon v-if="icon" :name="icon" :size="iconSize" :weight="iconWeight" /></slot>
    <span class="ui-sidebar-item__label"><slot /></span>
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
    :label="tooltipLabel"
    :target="tooltipTarget"
    :brand="tone === 'brand' && !collapsed"
    :visible="Boolean(collapsed && hovered && variant !== 'profile' && variant !== 'account' && !disabled)"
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
      inline-size 320ms cubic-bezier(0.4, 0, 0.2, 1),
      background-color 140ms ease,
      color 140ms ease;
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    @include typography.text('label-compact');

    &:focus-visible {
      outline: 2px solid var(--ui-color-focus-ring);
      outline-offset: -2px;
    }

    &:hover:not(:disabled):not([aria-disabled='true']):not(.ui-sidebar-item--profile):not(.ui-sidebar-item--brand):not(.ui-sidebar-item--list):not(.ui-sidebar-item--nested):not(.ui-sidebar-item--account) {
      --_icon: var(--ui-color-icon-sub);

      background: var(--ui-color-bg-soft);
      color: var(--ui-color-text-sub);
    }

    &--brand:hover:not(:disabled):not([aria-disabled='true']) {
      --_icon: var(--ui-color-bg-white);

      background: var(--ui-color-brand-dark);
      color: var(--ui-color-bg-white);
    }

    &--collapsed.ui-sidebar-item--brand:hover:not(:disabled):not([aria-disabled='true']) {
      background: var(--ui-color-bg-soft);
      color: var(--ui-color-text-sub);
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
      max-inline-size: 240px;
      overflow: hidden;
      white-space: nowrap;
      opacity: 1;
      transition:
        max-inline-size 320ms cubic-bezier(0.4, 0, 0.2, 1),
        opacity 140ms ease 70ms;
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
      transition: opacity 140ms ease;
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
      block-size: 28px;
      align-self: stretch;
      justify-content: flex-start;
      gap: var(--ui-space-6);
      padding: var(--ui-space-4);

      .ui-sidebar-item__label {
        max-inline-size: 0;
        opacity: 0;
        // Let the label fade before its width contracts so it never looks clipped.
        transition:
          max-inline-size 300ms cubic-bezier(0.22, 1, 0.36, 1) 35ms,
          opacity 100ms ease-out;
      }

      transition:
        inline-size 360ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 140ms ease,
        color 140ms ease;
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
      --_icon: var(--ui-color-icon-sub);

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
