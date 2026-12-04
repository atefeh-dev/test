<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { RouterLink, useRouter } from 'vue-router'
import { navCaption, type ResolvedNavItem } from '@/core/module'
import { UiSidebarItem, type UiSidebarItemVariant } from '@/ui'

defineProps<{
  item: ResolvedNavItem
  active?: boolean
  variant?: Extract<UiSidebarItemVariant, 'product' | 'account'>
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
    :active="active"
    @click="item.to ? undefined : item.action?.({ router })"
  >
    {{ navCaption(item, t) }}
  </UiSidebarItem>
</template>
