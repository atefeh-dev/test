<script setup lang="ts">
withDefaults(defineProps<{ src: string; alt?: string; size?: number | 'small' | 'medium' | 'large' }>(), {
  alt: '',
  size: 20,
})
</script>

<template>
  <img
    class="ui-avatar"
    :src="src"
    :alt="alt"
    :style="{
      '--ui-avatar-size': typeof size === 'number' ? `${size}px` : `var(--ui-avatar-size-${size})`,
    }"
  />
</template>

<style lang="scss">
@layer ui.components {
  .ui-avatar {
    display: block;
    flex: none;
    inline-size: var(--ui-avatar-size, 20px);
    block-size: var(--ui-avatar-size, 20px);
    border-radius: var(--ui-radius-4);
    object-fit: cover;
  }
}
</style>
