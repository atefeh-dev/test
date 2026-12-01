<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { ResolvedNavItem } from '@/core/module'
import { UiSidebarDivider, UiSidebarHeading, UiSidebarPanel, UiSidebarSection } from '@/ui'
import NavEntry from './NavEntry.vue'

defineProps<{ items: ResolvedNavItem[]; activeId: string | null }>()

const { t } = useI18n()
</script>

<template>
  <UiSidebarPanel>
    <UiSidebarHeading :title="t('nav.management')" />
    <UiSidebarDivider />
    <UiSidebarSection as="nav" :aria-label="t('nav.management')">
      <NavEntry v-for="item in items" :key="item.id" :item="item" :active="item.id === activeId" />
    </UiSidebarSection>
  </UiSidebarPanel>
</template>
