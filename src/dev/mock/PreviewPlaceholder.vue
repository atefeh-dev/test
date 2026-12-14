<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { UiSectionHeader } from '@/ui'

const route = useRoute()
// `access-control` and `admin.system.access-control` both read "Access Control".
const title = computed(() =>
  String(route.params.slug)
    .split('.')
    .pop()!
    .replace(
      /(^|-)(.)/g,
      (_, gap: string, letter: string) => `${gap && ' '}${letter.toUpperCase()}`,
    ),
)
</script>

<template>
  <div class="preview-placeholder">
    <UiSectionHeader as="h1" :title="title" />
  </div>
</template>

<style lang="scss" scoped>
.preview-placeholder {
  padding: var(--ui-space-24) 0;
}
</style>
