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

    &--neutral {
      background: var(--ui-color-neutral-200);
      color: var(--ui-color-text-sub-600);
    }

    &--info {
      background: var(--ui-color-bg-brand-subtle);
      color: var(--ui-color-text-info-strong);
    }

    // The stroke is drawn inside the box and does not change its size, as in Figma.
    &--outline {
      background: var(--ui-color-bg-white);
      color: var(--ui-color-text-secondary);
      box-shadow: inset 0 0 0 1px var(--ui-color-border-secondary);
    }

    // The icon has its own color, whatever item the badge sits in.
    &.ui-badge--faded .ui-icon {
      color: var(--ui-color-icon-strong);
    }

    &--faded {
      padding-block: var(--ui-space-2);
      padding-inline: var(--ui-space-4) var(--ui-space-8);
      background: var(--ui-color-bg-faded);
      color: var(--ui-color-text-faded);
      @include typography.text('subheading-2x-small');
    }

    // Figma "Limited": hugs its content (50 × 18 with the word "Limited"). The 1px stroke is a real
    // border, and the 2px of vertical padding + 12px line + 2px border make the 18px height.
    &--limited {
      padding-block: var(--ui-space-2);
      padding-inline: var(--ui-space-6);
      gap: var(--ui-space-2);
      border: var(--ui-stroke-sm) solid var(--ui-color-border-secondary);
      border-radius: var(--ui-radius-full);
      background: var(--ui-color-bg-white);
      color: var(--ui-color-text-sub);
      @include typography.text('label-2x-small');
    }
  }
}
</style>
