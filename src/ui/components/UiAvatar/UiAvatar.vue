<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    src: string
    /** Empty for a decorative avatar (the default). */
    alt?: string
    /** A named size from the design tokens, or a pixel value for one-off cases. */
    size?: number | 'small' | 'compact' | 'medium' | 'large'
  }>(),
  { alt: '', size: 'small' },
)

const sizeValue = computed(() =>
  typeof props.size === 'number' ? `${props.size}px` : `var(--ui-avatar-size-${props.size})`,
)
</script>

<template>
  <img class="ui-avatar" :src="src" :alt="alt" :style="{ '--ui-avatar-size': sizeValue }" />
</template>

<style lang="scss">
@layer ui.components {
  .ui-avatar {
    display: block;
    flex: none;
    inline-size: var(--ui-avatar-size);
    block-size: var(--ui-avatar-size);
    border-radius: var(--ui-radius-4);
    object-fit: cover;
  }
}
</style>
