<script setup lang="ts">
withDefaults(
  defineProps<{
    /** `faded` is the count style: Inter, uppercase, usually with an icon. */
    tone?: 'neutral' | 'info' | 'outline' | 'faded' | 'limited'
    shape?: 'rounded' | 'pill'
  }>(),
  { tone: 'neutral', shape: 'rounded' },
)
</script>

<template>
  <span :class="['ui-badge', `ui-badge--${tone}`, `ui-badge--${shape}`]">
    <slot name="icon" />
    <slot />
  </span>
</template>

<style lang="scss">
@use '../../styles/typography';

@layer ui.components {
  .ui-badge {
    position: relative;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    gap: var(--ui-space-2);
    padding: var(--ui-space-2) var(--ui-space-6);
    white-space: nowrap;
    @include typography.text('caption-1');

    &--rounded {
      border-radius: var(--ui-radius-4);
    }

    &--pill {
      border-radius: var(--ui-radius-full);
    }

    // The text color is inherited. Figma's text/sub-600 (`--ui-color-text-sub`) is not applied
    // here yet: it would change how the badge looks.
    &--neutral {
      background: var(--ui-color-bg-soft);
    }

    &--info {
      background: var(--ui-color-bg-brand-subtle);
      color: var(--ui-color-text-info-strong);
    }

    // The stroke is drawn inside the box and does not change its size, as in Figma.
    &--outline {
      background: var(--ui-color-bg-white);
      color: var(--ui-color-text-secondary);
      box-shadow: inset 0 0 0 var(--ui-stroke-sm) var(--ui-color-border-secondary);
    }

    // The icon has its own color, whatever item the badge sits in.
    &.ui-badge--faded .ui-icon {
      color: var(--ui-color-icon-strong);
    }

    &--faded {
      padding-inline: var(--ui-space-4) var(--ui-space-8);
      background: var(--ui-color-bg-faded);
      color: var(--ui-color-text-faded);
      @include typography.text('subheading-2x-small');
    }

    // Figma "Limited": hugs its content. A 1px stroke on the top and both sides (none at the bottom),
    // a 2px gap, and 2px of vertical padding around the 12px line, with 4px at the start and 8px at
    // the end. The gap and the vertical padding are the base badge's.
    &--limited {
      padding-inline: var(--ui-space-4) var(--ui-space-8);
      border: solid var(--ui-color-border-secondary);
      border-width: var(--ui-stroke-sm) var(--ui-stroke-sm) 0;
      border-radius: var(--ui-radius-full);
      background: var(--ui-color-bg-white);
      color: var(--ui-color-text-sub);
      @include typography.text('label-2x-small');
    }
  }
}
</style>
