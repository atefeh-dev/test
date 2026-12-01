<script setup lang="ts">
import { UiIcon, type IconName } from '../UiIcon'

withDefaults(defineProps<{ icon: IconName; label: string; size?: number }>(), {
  size: 20,
})
</script>

<template>
  <button
    type="button"
    class="ui-sidebar-action"
    :class="{ 'ui-sidebar-action--sidebar-toggle': icon === 'sidebar-simple' }"
    :aria-label="label"
  >
    <template v-if="icon === 'sidebar-simple'">
      <UiIcon class="ui-sidebar-action__icon ui-sidebar-action__icon--regular" :name="icon" :size="size" />
      <UiIcon class="ui-sidebar-action__icon ui-sidebar-action__icon--fill" :name="icon" :size="size" weight="fill" />
    </template>
    <UiIcon v-else :name="icon" :size="size" />
  </button>
</template>

<style lang="scss">
@layer ui.components {
  .ui-sidebar-action {
    display: block;
    flex: none;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--ui-radius-4);
    background: none;
    color: var(--ui-color-icon-soft);
    cursor: pointer;

    &--sidebar-toggle {
      display: grid;
      place-items: center;
      background: transparent;

      &:hover,
      &:focus-visible {
        .ui-sidebar-action__icon--regular {
          opacity: 0;
        }

        .ui-sidebar-action__icon--fill {
          opacity: 1;
        }
      }
    }

    &__icon {
      grid-area: 1 / 1;
      transition: opacity 120ms ease-out;
    }

    &__icon--fill {
      opacity: 0;
    }

    &:focus-visible {
      outline: 2px solid var(--ui-color-focus-ring);
      outline-offset: 2px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ui-sidebar-action__icon {
      transition-duration: 0.01ms;
    }
  }
}
</style>
