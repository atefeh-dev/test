<script setup lang="ts">
import UiSectionHeader from './UiSectionHeader.vue'
</script>

<template>
  <div style="display: grid; gap: var(--ui-space-24)">
    <UiSectionHeader
      variant="bold"
      title="Where would you like to start?"
      description="Here are a few things you can do in your workspace."
    />
    <UiSectionHeader
      title="See what you can do here"
      description="We create Doclast to simplify the document management workflow."
    />
  </div>
</template>
