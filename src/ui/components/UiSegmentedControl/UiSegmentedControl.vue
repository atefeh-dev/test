<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    options: readonly { value: string; label: string }[]
    /** Accessible name of the group. */
    label?: string
    /** Fill of the selected segment. The design uses `weak` in one state and `white` in the others. */
    surface?: 'white' | 'weak'
  }>(),
  { surface: 'white' },
)

const model = defineModel<string>({ required: true })
const activeIndex = computed(() =>
  Math.max(
    0,
    props.options.findIndex((option) => option.value === model.value),
  ),
)
</script>

<template>
  <div
    :class="['ui-segmented-control', `ui-segmented-control--${surface}`]"
    :style="{ '--segment-count': options.length, '--active-index': activeIndex }"
    role="group"
    :aria-label="label"
  >
    <span class="ui-segmented-control__indicator" aria-hidden="true" />
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="ui-segmented-control__segment"
      :class="{
        'ui-segmented-control__segment--active': option.value === model,
      }"
      :aria-pressed="option.value === model"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style lang="scss">
@use '../../styles/mixins';
@use '../../styles/typography';

@layer ui.components {
  .ui-segmented-control {
    // The indicator's position is computed from these two, so the layout reads them too.
    --_segment-gap: var(--ui-space-4);
    --_segment-padding: var(--ui-space-4);
    --_active-bg: var(--ui-color-bg-white);

    position: relative;
    display: flex;
    gap: var(--_segment-gap);
    padding: var(--_segment-padding);
    border-radius: var(--ui-radius-8);
    background: var(--ui-color-bg-soft);

    &__indicator {
      position: absolute;
      z-index: 0;
      inset-block: var(--_segment-padding);
      inset-inline-start: calc(
        var(--_segment-padding) + var(--active-index) * (100% - var(--_segment-padding)) /
          var(--segment-count)
      );
      inline-size: calc(
        (100% - 2 * var(--_segment-padding) - (var(--segment-count) - 1) * var(--_segment-gap)) /
          var(--segment-count)
      );
      border-radius: var(--ui-radius-6);
      background: var(--_active-bg);
      // The stroke is drawn inside the box and does not change its size, as in Figma.
      box-shadow: inset 0 0 0 var(--ui-stroke-sm) var(--ui-color-stroke-sub);
      pointer-events: none;
      transition:
        inset-inline-start 260ms cubic-bezier(0.2, 0.8, 0.2, 1),
        background-color 180ms ease,
        box-shadow 180ms ease;
      will-change: inset-inline-start;
    }

    &--weak {
      --_active-bg: var(--ui-color-bg-weak);
    }

    &__segment {
      flex: 1 1 0;
      position: relative;
      z-index: 1;
      min-inline-size: 0;
      margin: 0;
      padding: var(--ui-space-4);
      border: 0;
      border-radius: var(--ui-radius-6);
      background: transparent;
      color: var(--ui-color-text-soft);
      text-align: center;
      cursor: pointer;
      transition: color 180ms ease;
      @include typography.text('label-compact');

      @include mixins.focus-ring(1px);

      &--active {
        color: var(--ui-color-text-sub);
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-segmented-control__indicator,
    .ui-segmented-control__segment {
      transition-duration: var(--ui-motion-duration-reduced);
    }
  }
}
</style>
