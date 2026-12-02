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
    /** Left icon. Without it the banner has none. */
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
      <UiIcon v-if="icon" class="ui-app-banner__icon" :name="icon" :size="20" />
      <div v-if="title || description || $slots.default" class="ui-app-banner__message">
        <span v-if="title" class="ui-app-banner__title">{{ title }}</span>
        <span v-if="title && (description || $slots.default)" class="ui-app-banner__separator" aria-hidden="true">·</span>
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
@layer ui.components {
  // Figma's filled banner: centered inline message, 44px high with 12px × 48px padding.
  .ui-app-banner {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: var(--ui-layout-app-banner-height);
    min-inline-size: 0;
    padding: var(--ui-space-12) var(--ui-space-48);
    background: var(--_background);
    color: var(--ui-color-bg-white);

    &--error { --_background: var(--ui-color-banner-error); }
    &--warning {
      --_background: var(--ui-color-banner-warning);
    }
    &--success { --_background: var(--ui-color-banner-success); }
    &--information { --_background: var(--ui-color-banner-information); }
    &--faded { --_background: var(--ui-color-banner-faded); }

    &__content {
      display: flex;
      align-items: center;
      gap: var(--ui-space-12);
      min-inline-size: 0;
    }

    &__icon {
      flex: none;
    }

    &__message {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-8);
      min-inline-size: 0;
      white-space: nowrap;
      font-family: var(--ui-font-family-sans);
      font-size: 14px;
      font-weight: 400;
      line-height: 20px;
      letter-spacing: -0.006em;
    }

    &__title { font-weight: 400; }
    &__separator { opacity: 0.8; }

    &__action {
      flex: none;
      font-family: var(--ui-font-family-sans);
      font-size: 14px;
      font-weight: 400;
      line-height: 20px;
      letter-spacing: -0.006em;
    }

    &__action :is(a, button) {
      color: inherit;
      font: inherit;
      letter-spacing: inherit;
      text-decoration: underline;
      text-underline-offset: 2px;
    }

    &__dismiss {
      position: absolute;
      inset-inline-end: var(--ui-space-48);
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
