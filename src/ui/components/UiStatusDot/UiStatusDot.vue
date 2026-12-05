<script setup lang="ts">
/** One entry per Figma "Status Badge" type. */
export type UiStatusDotType = 'offline' | 'brand'

withDefaults(defineProps<{ type?: UiStatusDotType }>(), { type: 'offline' })
</script>

<template>
  <svg
    :class="['ui-status-dot', `ui-status-dot--${type}`]"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="8" cy="8" r="5" stroke-width="2" />
  </svg>
</template>

<style lang="scss">
@layer ui.components {
  .ui-status-dot {
    display: block;
    flex: none;

    circle {
      fill: var(--_fill);
      stroke: var(--ui-color-border-inverted);
    }

    &--offline {
      --_fill: var(--ui-color-bg-disabled);
    }

    &--brand {
      --_fill: var(--ui-color-brand-primary);
    }
  }
}
</style>
