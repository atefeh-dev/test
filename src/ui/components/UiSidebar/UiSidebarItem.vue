<script setup lang="ts">
import { computed, ref, useAttrs, watch, type Component } from "vue";
import { UiIcon, type IconName } from "../UiIcon";
import { useCollapsed, useExpandSidebar } from "./context";
import type { UiSidebarItemVariant } from "./types";
import UiSidebarTooltip from "./UiSidebarTooltip.vue";
import { useRailTooltip } from "./useRailTooltip";

const props = withDefaults(
  defineProps<{
    /** Element or component to render, for example a router link. Defaults to `a` with an `href`, else `button`. */
    as?: string | Component;
    variant?: UiSidebarItemVariant;
    tone?: "default" | "brand";
    /** Visual state for a selected row. */
    active?: boolean;
    disabled?: boolean;
    icon?: IconName;
    /** Pushes the trailing content to the end of the row instead of placing it after the label. */
    spread?: boolean;
    /**
     * Change this number to drop a small arrow into the icon, once per change, for example when a
     * new task lands in the tray of "Assigned to me". The icon itself stays still. Meant for a
     * row whose icon is a `UiIcon` with a gap in it, like the tray.
     */
    nudge?: number;
    /**
     * Something in this row wants attention (a badge, a dot). The expanded rail shows that in the
     * row's trailing content, which the collapsed rail has no room for, so there it becomes a small
     * dot on the corner of the icon. Outside the collapsed rail this does nothing.
     */
    indicator?: boolean;
  }>(),
  {
    variant: "product",
    tone: "default",
    spread: false,
    active: false,
    disabled: false,
    nudge: 0,
    indicator: false,
  },
);

defineOptions({ inheritAttrs: false });

// Rows whose label already says everything, or that have their own collapsed form, show no pill.
const WITHOUT_TOOLTIP: UiSidebarItemVariant[] = ["profile", "account"];

const attrs = useAttrs();
const collapsed = useCollapsed();
const expandSidebar = useExpandSidebar();
const { hovered, target, onEnter, onLeave } = useRailTooltip();
const label = ref<HTMLElement>();

// Every nudge mounts a fresh arrow, which is what restarts the animation, even while a previous
// one is still playing. The arrow removes itself when it has finished.
const arrival = ref(0);
const arriving = ref(false);
watch(
  () => props.nudge,
  () => {
    arrival.value += 1;
    arriving.value = true;
  },
);

// `attrs` is not reactive, so this is a function (re-read on every render), not a computed.
const tag = () => props.as ?? (attrs.href ? "a" : "button");
const iconSize = computed(() =>
  props.variant === "list" || props.variant === "nested" ? 18 : 20,
);
const arrowSize = computed(() => Math.round(iconSize.value * 0.4));
const iconWeight = computed(() =>
  props.active ||
  ((props.variant === "nested" || props.variant === "account") && hovered.value)
    ? "duotone"
    : "regular",
);
// Rows with their own collapsed form (the profile and the account) have no corner to put it on.
const showsIndicator = computed(
  () =>
    props.indicator &&
    collapsed.value &&
    !WITHOUT_TOOLTIP.includes(props.variant),
);
const showsTooltip = computed(
  () =>
    collapsed.value &&
    hovered.value &&
    !props.disabled &&
    !WITHOUT_TOOLTIP.includes(props.variant),
);
const onClick = (event: MouseEvent) => {
  if (props.disabled) {
    event.preventDefault();
  } else if (props.variant === "list") {
    // A list row only opens the sidebar: it never navigates, collapsed or not.
    event.preventDefault();
    if (collapsed.value) expandSidebar();
  }
};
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
    <slot name="icon"
      ><UiIcon v-if="icon" :name="icon" :size="iconSize" :weight="iconWeight"
    /></slot>
    <span
      v-if="arriving"
      :key="arrival"
      class="ui-sidebar-item__arrival"
      :style="{ '--_arrival-size': `${iconSize}px` }"
      aria-hidden="true"
      @animationend="arriving = false"
    >
      <UiIcon name="arrow-down" :size="arrowSize" weight="bold" />
    </span>
    <Transition name="ui-sidebar-item-dot">
      <span
        v-if="showsIndicator"
        class="ui-sidebar-item__indicator"
        :style="{ '--_indicator-icon': `${iconSize}px` }"
        aria-hidden="true"
      />
    </Transition>
    <span ref="label" class="ui-sidebar-item__label"><slot /></span>
    <Transition name="ui-sidebar-item-trailing">
      <span
        v-if="$slots.trailing && !collapsed"
        class="ui-sidebar-item__trailing"
      >
        <slot name="trailing" />
      </span>
    </Transition>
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
@use "../../styles/functions" as *;
@use "../../styles/mixins";
@use "../../styles/typography";

@layer ui.components {
  .ui-sidebar-item {
    --_icon: var(--ui-sidebar-item-icon, var(--ui-color-icon-sub));

    position: relative;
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
      inline-size var(--ui-motion-duration-expand)
        var(--ui-motion-ease-standard),
      background-color var(--ui-motion-duration-fast) ease,
      color var(--ui-motion-duration-fast) ease;
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    @include typography.text("label-compact");

    @include mixins.focus-ring(-2px);

    // The other variants define their own hover below.
    &--product:hover:not(:disabled):not([aria-disabled="true"]) {
      --_icon: var(--ui-color-icon-sub);

      background: var(--ui-color-bg-soft);
      color: var(--ui-color-text-sub);
    }

    // Start Here: the handshake icon follows the label to purple on hover.
    &--brand.ui-sidebar-item--product:not(
        .ui-sidebar-item--collapsed
      ):hover:not(:disabled):not([aria-disabled="true"]) {
      --_icon: var(--ui-color-brand-primary);

      color: var(--ui-color-brand-primary);
    }

    &--list:hover:not(:disabled):not([aria-disabled="true"]) {
      --_icon: var(--ui-color-icon-sub);

      background: transparent;
      color: var(--ui-color-text-sub);
    }

    &--nested:hover:not(:disabled):not([aria-disabled="true"]) {
      --_icon: var(--ui-color-icon-strong);

      background: transparent;
      color: var(--ui-color-text-strong);

      .ui-sidebar-item__label {
        @include typography.text("label-x-small-emphasized");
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

    &[aria-current="page"] {
      --_icon: var(--ui-color-icon-sub);

      background: var(--ui-color-bg-soft);
      color: var(--ui-color-text-strong);
    }

    // A selected sub-list row (a record under Records): strong text and icon, no fill, and the
    // caret that hover shows stays visible.
    &--nested[aria-current="page"] {
      --_icon: var(--ui-color-text-strong);

      background: none;

      .ui-sidebar-item__hover-caret {
        opacity: 1;
      }
    }

    &--disabled,
    &:disabled,
    &[aria-disabled="true"] {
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
        max-inline-size var(--ui-motion-duration-expand)
          var(--ui-motion-ease-standard),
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

    // The arrow of a new item (see `nudge`). It sits over the icon, out of the row's layout, so the
    // icon never moves; it takes the brand color so it reads as news.
    &__arrival {
      --_icon: var(--ui-color-brand-primary);

      position: absolute;
      inset-block: 0;
      inset-inline-start: var(--_arrival-inset, var(--ui-space-4));
      display: flex;
      align-items: center;
      justify-content: center;
      inline-size: var(--_arrival-size);
      opacity: 0;
      pointer-events: none;
      animation: ui-sidebar-item-arrive 600ms var(--ui-motion-ease-out) 1 both;
    }

    // The dot of a row that wants attention in the collapsed rail: 6px, on the icon's top-right
    // corner, out of the row's layout so the icon never moves. Its ring is the rail's color, so it
    // reads as a cut-out; the icon starts where the arrival arrow does, so they share the inset.
    &__indicator {
      position: absolute;
      inset-block-start: var(--ui-space-2);
      inset-inline-start: calc(
        var(--_arrival-inset, var(--ui-space-4)) + var(--_indicator-icon) -
          #{px-to-rem(5)}
      );
      box-sizing: content-box;
      inline-size: var(--ui-space-6);
      block-size: var(--ui-space-6);
      border: 1.5px solid var(--ui-color-border-inverted);
      border-radius: 50%;
      background: var(--ui-color-indicator);
      pointer-events: none;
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
      --_arrival-inset: var(--ui-space-7);

      gap: var(--ui-space-7);
      padding-block: var(--ui-space-4);
      padding-inline: var(--ui-space-7) var(--ui-space-6);
      color: var(--ui-color-text-soft);
      @include typography.text("label-x-small");
    }

    &--nested {
      --_arrival-inset: 0px;

      block-size: px-to-rem(22);
      gap: var(--ui-space-7);
      padding-block: var(--ui-space-2);
      padding-inline: 0;
      @include typography.text("label-x-small");

      .ui-sidebar-item__label {
        flex: 0 1 auto;
      }
    }

    &--profile {
      padding-block: var(--ui-space-6);
      @include typography.text("label-x-small");

      .ui-sidebar-item__label {
        flex: 1;
      }

      .ui-sidebar-item__trailing {
        color: var(--ui-color-text-soft);
      }
    }

    &--account {
      --_arrival-inset: var(--ui-space-6);

      padding: var(--ui-space-6);
      color: var(--ui-color-text-sub);
      @include typography.text("label-compact");

      &:hover:not(:disabled):not([aria-disabled="true"]) {
        --_icon: var(--ui-color-icon-strong);

        background: transparent;
        color: var(--ui-color-text-strong);
      }

      &[aria-current="page"] {
        --_icon: var(--ui-color-icon-strong);

        background: transparent;
        color: var(--ui-color-text-strong);
      }
    }

    // Icon-only form inside the narrow rail.
    &--collapsed {
      // Keep the row's leading edge and padding identical to the expanded rail.
      // Centering a 28px row during collapse makes its icon travel across the rail.
      block-size: var(--ui-layout-sidebar-row-height);
      align-self: stretch;
      justify-content: flex-start;
      gap: var(--ui-space-6);
      padding: var(--ui-space-4);
      transition:
        inline-size var(--ui-motion-duration-collapse) var(--ui-motion-ease-out),
        background-color var(--ui-motion-duration-fast) ease,
        color var(--ui-motion-duration-fast) ease;

      .ui-sidebar-item__label {
        max-inline-size: 0;
        opacity: 0;
        // Let the label fade before its width contracts so it never looks clipped.
        transition:
          max-inline-size 300ms var(--ui-motion-ease-out) 35ms,
          opacity 100ms ease-out;
      }
    }

    // List rows have their own padding; their leading icons keep the expanded-state x position.
    &--collapsed.ui-sidebar-item--list {
      block-size: px-to-rem(24);
      gap: var(--ui-space-7);
      padding: var(--ui-space-4) var(--ui-space-6) var(--ui-space-4)
        var(--ui-space-7);
    }

    &--collapsed.ui-sidebar-item--account {
      inline-size: px-to-rem(32);
      block-size: px-to-rem(32);
      align-self: center;
      justify-content: center;
      padding: var(--ui-space-6);
      border: var(--ui-stroke-sm) solid var(--ui-color-stroke-soft);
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

  // What the expanded rail shows at the end of a row (a badge) and what the collapsed rail shows
  // in its place (a dot) are swapped by `v-if`, so each gets a transition: without one they would
  // vanish and appear in the first frame of the rail's own 300ms of motion.
  //
  // The badge fades as the row narrows around it, and comes back once there is room for it. The dot
  // waits for the rail to be narrow, then fades in. Opacity only: nothing moves.
  .ui-sidebar-item-trailing-enter-active {
    transition: opacity var(--ui-motion-duration-fast) ease 120ms;
  }

  .ui-sidebar-item-trailing-leave-active {
    transition: opacity var(--ui-motion-duration-fast) ease;
  }

  .ui-sidebar-item-trailing-enter-from,
  .ui-sidebar-item-trailing-leave-to {
    opacity: 0;
  }

  .ui-sidebar-item-dot-enter-active {
    transition: opacity var(--ui-motion-duration-fast) ease 160ms;
  }

  .ui-sidebar-item-dot-leave-active {
    transition: opacity 90ms ease;
  }

  .ui-sidebar-item-dot-enter-from,
  .ui-sidebar-item-dot-leave-to {
    opacity: 0;
  }

  // A new item lands in the tray: the arrow fades in above the gap, moves down into it and fades
  // out. Distances follow the icon's size (20px: it starts about 4px above the center and ends
  // level with it, inside the tray).
  @keyframes ui-sidebar-item-arrive {
    0% {
      opacity: 0;
      transform: translateY(calc(var(--_arrival-size) * -0.22));
    }

    25%,
    60% {
      opacity: 1;
    }

    100% {
      opacity: 0;
      transform: translateY(calc(var(--_arrival-size) * -0.02));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar-item,
    .ui-sidebar-item__label,
    .ui-sidebar-item-trailing-enter-active,
    .ui-sidebar-item-trailing-leave-active,
    .ui-sidebar-item-dot-enter-active,
    .ui-sidebar-item-dot-leave-active {
      transition-duration: var(--ui-motion-duration-reduced);
      transition-delay: 0ms;
    }

    // No motion, no arrow.
    .ui-sidebar-item__arrival {
      display: none;
    }
  }
}
</style>
