<script setup lang="ts">
import UiButton from './UiButton.vue'
</script>

<template>
  <div style="display: flex; flex-wrap: wrap; gap: var(--ui-space-12); align-items: center">
    <UiButton>Browse</UiButton>
    <UiButton>Create</UiButton>
    <UiButton icon="book-open-text">Guide</UiButton>
    <UiButton icon="chat-text">Ask</UiButton>
    <UiButton href="#link">As a link</UiButton>
  </div>
</template>
