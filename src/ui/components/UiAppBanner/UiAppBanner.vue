<script setup lang="ts">
import { UiIcon, type IconName } from '../UiIcon'

/** One entry per Figma "Status". */
export type UiAppBannerStatus = 'error' | 'warning' | 'success' | 'information' | 'faded'
/** One entry per Figma "Style". */
export type UiAppBannerVariant = 'filled'

withDefaults(
  defineProps<{
    status?: UiAppBannerStatus
    variant?: UiAppBannerVariant
    title?: string
    description?: string
    /** Left icon, drawn filled as in Figma. Without it the banner has none. */
    icon?: IconName
    /** Shows the dismiss icon; it emits `dismiss`. */
    dismissible?: boolean
    /** Accessible name of the dismiss button. */
    dismissLabel?: string
  }>(),
  { status: 'warning', variant: 'filled', dismissible: false },
)

const emit = defineEmits<{ dismiss: [] }>()
</script>

<template>
  <div :class="['ui-app-banner', `ui-app-banner--${status}`, `ui-app-banner--${variant}`]">
    <div class="ui-app-banner__content">
      <UiIcon v-if="icon" class="ui-app-banner__icon" :name="icon" :size="20" weight="fill" />
      <div v-if="title || description || $slots.default" class="ui-app-banner__message">
        <span v-if="title" class="ui-app-banner__title">{{ title }}</span>
        <span v-if="title && (description || $slots.default)" class="ui-app-banner__separator" aria-hidden="true">∙</span>
        <span v-if="description" class="ui-app-banner__description">{{ description }}</span>
        <span v-else-if="$slots.default" class="ui-app-banner__description"><slot /></span>
      </div>
      <div v-if="$slots.action" class="ui-app-banner__action"><slot name="action" /></div>
    </div>
    <button
      v-if="dismissible"
      type="button"
      class="ui-app-banner__dismiss"
      :aria-label="dismissLabel"
      @click="emit('dismiss')"
    >
      <UiIcon name="x" :size="16" />
    </button>
  </div>
</template>

<style lang="scss">
@use '../../styles/typography';

@layer ui.components {
  // Figma's filled banner: 36px high (8px above and below one 20px line), 48px at the sides, a
  // centered message with 12px between the icon, the message and the link. It fills its row; the
  // 1440px of the Figma frame is the page width it is drawn for.
  .ui-app-banner {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: var(--ui-layout-app-banner-height);
    min-inline-size: 0;
    padding: var(--ui-space-8) var(--ui-space-48);
    overflow: clip;
    background: var(--_background);
    color: var(--ui-color-bg-white);

    &--error {
      --_background: var(--ui-color-banner-error);
    }

    &--warning {
      --_background: var(--ui-color-banner-warning);
    }

    &--success {
      --_background: var(--ui-color-banner-success);
    }

    &--information {
      --_background: var(--ui-color-banner-information);
    }

    &--faded {
      --_background: var(--ui-color-banner-faded);
    }

    &__content {
      display: flex;
      align-items: center;
      gap: var(--ui-space-12);
      min-inline-size: 0;
    }

    &__icon {
      flex: none;
    }

    // The title and the separator are Label/Small; the description is Paragraph/Small.
    &__message {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-8);
      min-inline-size: 0;
      white-space: nowrap;
      @include typography.text('label-small');
    }

    &__description {
      @include typography.text('paragraph-small');
    }

    &__action {
      flex: none;
      white-space: nowrap;
      @include typography.text('label-small');
    }

    &__action :is(a, button) {
      color: inherit;
      font: inherit;
      font-feature-settings:
        'cv09' 1,
        'ss11' 1,
        'calt' 0,
        'liga' 0;
      letter-spacing: inherit;
      text-decoration: underline solid;
      text-decoration-skip-ink: none;
      text-decoration-thickness: from-font;
      text-underline-position: from-font;
    }

    &__dismiss {
      position: absolute;
      inset-inline-end: var(--ui-space-12);
      display: grid;
      place-items: center;
      inline-size: 20px;
      block-size: 20px;
      margin: 0;
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      cursor: pointer;

      &:focus-visible {
        outline: 2px solid var(--ui-color-focus-ring);
        outline-offset: 2px;
      }
    }
  }
}
</style>
