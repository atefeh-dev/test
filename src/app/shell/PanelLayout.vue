<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useProductName } from '@/core/module'
import { useSettingsStore } from '@/core/settings/store'
import { UiAppLayout, UiPageNavigation, type UiPageNavigationAction } from '@/ui'
import AppSidebar from './AppSidebar.vue'
import { usePanelNavigation } from './usePanelNavigation'

const settings = useSettingsStore()
const { t } = useI18n()
const productName = useProductName()
const { main, footer, railActiveId, crumbs, inAdmin } = usePanelNavigation()

const adminActions = computed<UiPageNavigationAction[]>(() => [
  { id: 'guide', label: t('nav.guide'), icon: 'book-open-text' },
  { id: 'ask', label: t('nav.ask'), icon: 'chat-text' },
])

const toggleSidebar = () => (settings.sidebarCollapsed = !settings.sidebarCollapsed)
</script>

<template>
  <UiAppLayout>
    <template #header>
      <UiPageNavigation
        :brand="inAdmin ? undefined : { label: productName, icon: 'building-office' }"
        :items="crumbs"
        :actions="inAdmin ? adminActions : []"
        :collapsed="settings.sidebarCollapsed"
        :expand-label="t('nav.expand_sidebar')"
        :collapse-label="t('nav.collapse_sidebar')"
        :label="t('nav.page_navigation')"
        @toggle="toggleSidebar"
      />
    </template>

    <template #sidebar>
      <AppSidebar
        :main="main"
        :footer="footer"
        :active-id="railActiveId"
        :collapsed="settings.sidebarCollapsed"
        @update:collapsed="settings.sidebarCollapsed = $event"
      />
    </template>

    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.fullPath" />
    </RouterView>
  </UiAppLayout>
</template>
