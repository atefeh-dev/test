<script setup lang="ts">
import { DIRECTIONAL, ICONS, type IconName } from './icons'

withDefaults(defineProps<{ name: IconName; size?: number }>(), { size: 20 })
</script>

<template>
  <component
    :is="ICONS[name]"
    class="ui-icon"
    :class="{ 'ui-icon--directional': DIRECTIONAL.has(name) }"
    :size="size"
    weight="regular"
    aria-hidden="true"
    focusable="false"
  />
</template>

<style lang="scss">
@layer ui.components {
  .ui-icon {
    display: block;
    flex: none;
  }

  [dir='rtl'] .ui-icon--directional {
    transform: scaleX(-1);
  }
}
</style>
