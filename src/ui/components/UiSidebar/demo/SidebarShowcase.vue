<script setup lang="ts">
import SidebarRail from './SidebarRail.vue'
import type { Mode } from './data'

defineProps<{ mode: Mode; collapsed?: boolean }>()
</script>

<template>
  <div class="sidebar-showcase">
    <SidebarRail :mode="mode" :collapsed="collapsed" />
  </div>
</template>

<style>
.sidebar-showcase {
  block-size: 900px;
  inline-size: max-content;
  margin-inline-end: auto;
}
</style>
