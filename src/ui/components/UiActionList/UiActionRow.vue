<script setup lang="ts">
import { ref } from 'vue'
import { UiIcon, type IconName } from '../UiIcon'

defineProps<{
  icon: IconName
  title: string
  description?: string
}>()

// Under the pointer or the keyboard focus the icon is drawn duotone, as in Figma's hovered row.
// Only this row re-renders when it changes.
const active = ref(false)
</script>

<template>
  <li
    class="ui-action-row"
    @pointerenter="active = true"
    @pointerleave="active = false"
    @focusin="active = true"
    @focusout="active = false"
  >
    <UiIcon
      class="ui-action-row__icon"
      :name="icon"
      :size="32"
      :weight="active ? 'duotone' : 'regular'"
    />
    <div class="ui-action-row__text">
      <span class="ui-action-row__title">{{ title }}</span>
      <span v-if="description" class="ui-action-row__description">{{ description }}</span>
    </div>
    <div v-if="$slots.action" class="ui-action-row__action">
      <slot name="action" />
    </div>
  </li>
</template>

<style lang="scss">
@use '../../styles/functions' as *;
@use '../../styles/typography';

@layer ui.components {
  // Figma "Start Explore Item": a 32px icon, the name (title over description, 2px apart) and the
  // action at the end, 12px apart, with 6px above and below.
  .ui-action-row {
    display: flex;
    align-items: center;
    gap: var(--ui-space-12);
    padding-block: var(--ui-space-6);

    &__icon {
      color: var(--ui-color-icon-strong);
    }

    &__text {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      justify-content: center;
      gap: var(--ui-space-2);
      min-inline-size: 0;
    }

    &__title {
      color: var(--ui-color-text-strong);
      @include typography.text('label-small');
    }

    &__description {
      color: var(--ui-color-text-soft);
      @include typography.text('label-x-small');
    }

    // Not in Figma, where each button hugs its label: the actions of a list share a minimum width
    // (the width of "Browse") so their edges line up. A longer label still grows the button.
    &__action {
      display: flex;
      flex: none;

      > * {
        min-inline-size: px-to-rem(70);
      }
    }

    &:is(:hover, :focus-within) &__description {
      color: var(--ui-color-text-sub);
    }
  }
}
</style>
