<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    description?: string
    /** The heading element, so the page keeps a correct outline. */
    as?: 'h1' | 'h2' | 'h3' | 'h4'
    /** `bold` is the Figma start-here section title: bold, in the sub text color. */
    variant?: 'default' | 'bold'
  }>(),
  { as: 'h2', variant: 'default' },
)
</script>

<template>
  <div :class="['ui-section-header', `ui-section-header--${variant}`]">
    <component :is="as" class="ui-section-header__title">{{ title }}</component>
    <p v-if="description" class="ui-section-header__description">
      {{ description }}
    </p>
  </div>
</template>

<style lang="scss">
@use '../../styles/typography';

@layer ui.components {
  // A title over a one-line description, 4px apart.
  .ui-section-header {
    display: flex;
    flex-direction: column;
    gap: var(--ui-space-4);
    min-inline-size: 0;

    &__title {
      margin: 0;
      color: var(--ui-color-text-strong);
      @include typography.text('label-medium');
    }

    &__description {
      margin: 0;
      color: var(--ui-color-text-sub);
      @include typography.text('paragraph-small');
    }

    &--bold &__title {
      color: var(--ui-color-text-sub);
      @include typography.text('label-medium-bold');
    }
  }
}
</style>
