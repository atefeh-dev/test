<script setup lang="ts">
import UiStatusDot from './UiStatusDot.vue'
</script>

<template>
  <div style="display: flex; gap: var(--ui-space-12); align-items: center">
    <UiStatusDot />
    <UiStatusDot type="brand" />
  </div>
</template>
