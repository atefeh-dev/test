<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { RouterLink, useRouter } from 'vue-router'
import type { ResolvedNavItem } from '@/core/module'
import { UiSidebarItem } from '@/ui'

defineProps<{
  item: ResolvedNavItem
  active?: boolean
  variant?: 'product' | 'account'
}>()

const { t } = useI18n()
const router = useRouter()
</script>

<template>
  <UiSidebarItem
    :as="item.to ? RouterLink : undefined"
    :to="item.to"
    :icon="item.icon"
    :variant="variant"
    :aria-current="active ? 'page' : undefined"
    @click="item.to ? undefined : item.action?.({ router })"
  >
    {{ item.text ?? t(item.label ?? '') }}
  </UiSidebarItem>
</template>
