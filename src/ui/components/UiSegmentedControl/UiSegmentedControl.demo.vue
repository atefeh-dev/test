<script setup lang="ts">
import { ref } from 'vue'
import UiSegmentedControl from './UiSegmentedControl.vue'

const options = [
  { value: 'accounts', label: 'Accounts' },
  { value: 'product', label: 'Product' },
  { value: 'system', label: 'System' },
]
const value = ref('product')
</script>

<template>
  <div style="inline-size: var(--ui-layout-sidebar-panel-header-width)">
    <UiSegmentedControl v-model="value" :options="options" label="Section" />
  </div>
</template>
