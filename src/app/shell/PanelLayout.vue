<script setup lang="ts">
import { computed } from 'vue'
import { useNavigation, type ResolvedNavItem } from '@/core/module'
import { useSettingsStore } from '@/core/settings/store'
import { UiAppLayout, UiSidebarLayout } from '@/ui'
import AdminPanel from './AdminPanel.vue'
import AppSidebar from './AppSidebar.vue'
import { useActiveNavigation } from './useActiveNavigation'

const MANAGEMENT = 'management'

const settings = useSettingsStore()
const main = useNavigation('main')
const admin = useNavigation('admin')
const account = useNavigation('account')

const activeId = useActiveNavigation([main, admin, account])

// Management is one entry in the footer that leads to the first admin page; the admin pages
// themselves are listed in the submenu once the user is inside them.
const inAdmin = computed(() => admin.value.some((item) => item.id === activeId.value))
const management = computed<ResolvedNavItem[]>(() => {
  const [first] = admin.value

  return first ? [{ id: MANAGEMENT, icon: 'gear', label: 'nav.management', to: first.to }] : []
})
const footer = computed(() => [...management.value, ...account.value])
// Inside the admin pages the rail is collapsed and Management is the entry that covers them.
const railActiveId = computed(() => (inAdmin.value ? MANAGEMENT : activeId.value))
</script>

<template>
  <UiAppLayout>
    <template #sidebar>
      <UiSidebarLayout v-if="inAdmin">
        <AppSidebar
          :main="main"
          :footer="footer"
          :active-id="railActiveId"
          :collapsible="false"
          collapsed
        />
        <AdminPanel :items="admin" :active-id="activeId" />
      </UiSidebarLayout>
      <AppSidebar
        v-else
        :main="main"
        :footer="footer"
        :active-id="activeId"
        :collapsed="settings.sidebarCollapsed"
        @toggle="settings.sidebarCollapsed = !settings.sidebarCollapsed"
      />
    </template>

    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.fullPath" />
    </RouterView>
  </UiAppLayout>
</template>
