<script setup lang="ts">
import { DIRECTIONAL, ICONS, type IconName } from './icons'

type IconWeight = 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone'

withDefaults(defineProps<{ name: IconName; size?: number; weight?: IconWeight }>(), {
  size: 20,
  weight: 'regular',
})
</script>

<template>
  <component
    :is="ICONS[name]"
    class="ui-icon"
    :class="{ 'ui-icon--directional': DIRECTIONAL.has(name) }"
    :size="size"
    :weight="weight"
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
