<script setup lang="ts">
import { computed } from 'vue'
import { useCollapsed } from './context'

const props = withDefaults(defineProps<{ height?: 4 | 8 }>(), { height: 8 })
const collapsed = useCollapsed()

// The 1px line sits at the vertical middle of the frame, on a pixel boundary.
const y = computed(() => (props.height === 8 ? 3.5 : 2))
</script>

<template>
  <svg
    class="ui-sidebar-divider"
    :class="{ 'ui-sidebar-divider--collapsed': collapsed }"
    width="100%"
    :height="height"
    aria-hidden="true"
    focusable="false"
  >
    <line x1="0" :y1="y" x2="100%" :y2="y" />
  </svg>
</template>

<style lang="scss">
@layer ui.components {
  .ui-sidebar-divider {
    --_inset: var(--ui-space-6);

    display: block;
    flex: none;
    inline-size: calc(100% - 2 * var(--_inset));
    margin-inline: var(--_inset);

    line {
      stroke: var(--ui-color-stroke-soft);
    }

    &--collapsed {
      inline-size: 31px;
      block-size: 8px;
      margin-inline: auto;
    }
  }

}
</style>
