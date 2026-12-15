<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { UiSectionHeader } from '@/ui'

const route = useRoute()
const { t } = useI18n()

// `assigned_to_me` and `admin.accounts.users` are the keys of `sidebar.assigned_to_me` and
// `sidebar.users`: the entry and its page share one caption.
const title = computed(() => t(`sidebar.${String(route.params.slug).split('.').pop()}`))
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
