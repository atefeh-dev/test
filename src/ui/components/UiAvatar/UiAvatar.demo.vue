<script setup lang="ts">
import UiAvatar from './UiAvatar.vue'

const src =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Crect width='20' height='20' fill='%23c4a092'/%3E%3C/svg%3E"
</script>

<template>
  <div style="display: flex; gap: var(--ui-space-12); align-items: center">
    <UiAvatar :src="src" alt="Demo" />
    <UiAvatar :src="src" alt="Demo" :size="32" />
  </div>
</template>
