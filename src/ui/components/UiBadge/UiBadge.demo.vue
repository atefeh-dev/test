<script setup lang="ts">
import { UiIcon } from '../UiIcon'
import UiBadge from './UiBadge.vue'
</script>

<template>
  <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
    <UiBadge tone="outline" shape="pill">Limited</UiBadge>
    <UiBadge tone="info">6 New</UiBadge>
    <UiBadge>12 New</UiBadge>
    <UiBadge tone="faded" shape="pill">
      <template #icon><UiIcon name="list-bullets" :size="12" /></template>
      16
    </UiBadge>
  </div>
</template>
