<script setup lang="ts">
withDefaults(defineProps<{ title: string; description?: string; as?: string }>(), { as: 'h2' })
</script>

<template>
  <div class="ui-sidebar-heading">
    <component :is="as" class="ui-sidebar-heading__title">{{ title }}</component>
    <p v-if="description" class="ui-sidebar-heading__description">
      {{ description }}
    </p>
  </div>
</template>

<style lang="scss">
@use '../../styles/typography';

@layer ui.components {
  .ui-sidebar-heading {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--ui-space-4);
    padding-inline: var(--ui-space-6);

    &__title,
    &__description {
      margin: 0;
    }

    &__title {
      color: var(--ui-color-text-strong);
      white-space: nowrap;
      @include typography.text('label-small');
    }

    &__description {
      color: var(--ui-color-text-sub);
      @include typography.text('paragraph-x-small');
    }
  }
}
</style>
