<script setup lang="ts">
import { UiIcon } from '../UiIcon'

defineProps<{ label: string }>()
</script>

<template>
  <button type="button" class="ui-sidebar-toggle" :aria-label="label">
    <UiIcon
      class="ui-sidebar-toggle__icon ui-sidebar-toggle__icon--regular"
      name="sidebar-simple"
      :size="20"
    />
    <UiIcon
      class="ui-sidebar-toggle__icon ui-sidebar-toggle__icon--fill"
      name="sidebar-simple"
      :size="20"
      weight="fill"
    />
  </button>
</template>

<style lang="scss">
@use '../../styles/mixins';

@layer ui.components {
  // The one button that collapses or expands a sidebar, wherever it is placed. A place that
  // needs another size or color restyles it from its own rule.
  .ui-sidebar-toggle {
    @include mixins.button-reset;

    display: grid;
    flex: none;
    place-items: center;
    border-radius: var(--ui-radius-4);
    color: var(--ui-color-icon-soft);
    cursor: pointer;

    &:hover,
    &:focus-visible {
      .ui-sidebar-toggle__icon--regular {
        opacity: 0;
      }

      .ui-sidebar-toggle__icon--fill {
        opacity: 1;
      }
    }

    &__icon {
      grid-area: 1 / 1;
      transition: opacity 120ms ease-out;
    }

    &__icon--fill {
      opacity: 0;
    }

    @include mixins.focus-ring;
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar-toggle__icon {
      transition-duration: var(--ui-motion-duration-reduced);
    }
  }
}
</style>
