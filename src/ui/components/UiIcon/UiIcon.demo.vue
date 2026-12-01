<script setup lang="ts">
import { ICONS, type IconName } from './icons'
import UiIcon from './UiIcon.vue'

const names = Object.keys(ICONS) as IconName[]
</script>

<template>
  <div style="display: flex; flex-wrap: wrap; gap: 12px">
    <span v-for="name in names" :key="name" :title="name"><UiIcon :name="name" /></span>
  </div>
  <p style="display: flex; gap: 8px; align-items: center">
    <UiIcon name="caret-right" :size="10" /> mirrors in RTL <UiIcon name="gear" :size="18" /> 18
    <UiIcon name="gear" :size="12" /> 12
  </p>
</template>
