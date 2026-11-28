<script setup lang="ts">
import UiVisuallyHidden from './UiVisuallyHidden.vue'
</script>

<template>
  <button type="button">
    <span aria-hidden="true">×</span>
    <UiVisuallyHidden>Close</UiVisuallyHidden>
  </button>
</template>
