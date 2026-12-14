<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useProductName } from '@/core/module'
import { useSettingsStore } from '@/core/settings/store'
import { UiAppLayout, UiPageNavigation, UiSidebarLayout, type UiPageNavigationAction } from '@/ui'
import AdminPanel from './AdminPanel.vue'
import AppSidebar from './AppSidebar.vue'
import { usePanelNavigation } from './usePanelNavigation'

const settings = useSettingsStore()
const { t } = useI18n()
const productName = useProductName()
const {
  identity,
  primary,
  product,
  pinned,
  lists,
  admin,
  management,
  profile,
  exits,
  activeId,
  crumbs,
  inAdmin,
} = usePanelNavigation()

const actions = computed<UiPageNavigationAction[]>(() => [
  { id: 'guide', label: t('nav.guide'), icon: 'book-open-text' },
  { id: 'ask', label: t('nav.ask'), icon: 'chat-text' },
])

// The page navigation names the workspace the user is in, with its logo; outside a workspace
// (before it loads) it names the product. The admin pages belong to no workspace.
const brand = computed(() => {
  if (inAdmin.value) return undefined

  const { workspace } = identity.value

  return workspace
    ? {
        label: workspace.name,
        image: workspace.logo,
        icon: workspace.logo ? undefined : ('building-office' as const),
      }
    : { label: productName.value, icon: 'building-office' as const }
})

// The page navigation's button collapses and expands the rail, the user's choice saved in the
// settings, in the admin pages too. The Administrator button in the rail's footer opens and
// closes the submenu beside it, and while it is open the rail turns neutral.
const managementOpen = ref(inAdmin.value)
watch(inAdmin, (entered) => entered && (managementOpen.value = true))

const collapsed = computed(() => settings.sidebarCollapsed)
const toggleSidebar = () => {
  settings.sidebarCollapsed = !settings.sidebarCollapsed
}
const toggleManagement = () => {
  managementOpen.value = !managementOpen.value
}
// What the sidebar shows, the same with or without the submenu beside it.
const rail = computed(() => ({
  primary: primary.value,
  product: product.value,
  pinned: pinned.value,
  lists: lists.value,
  profile: profile.value,
  user: identity.value.user,
  management: management.value,
  managementOpen: managementOpen.value,
  exits: exits.value,
  activeId: activeId.value,
  collapsed: collapsed.value,
  monochrome: managementOpen.value,
}))
// The sidebar asks to open itself when a list or a group is pressed in the narrow rail.
const setRailCollapsed = (value: boolean) => {
  settings.sidebarCollapsed = value
}
</script>

<template>
  <UiAppLayout>
    <template #header>
      <UiPageNavigation
        :brand="brand"
        :items="crumbs"
        :actions="actions"
        :collapsed="collapsed"
        :expand-label="t('nav.expand_sidebar')"
        :collapse-label="t('nav.collapse_sidebar')"
        :label="t('nav.page_navigation')"
        @toggle="toggleSidebar"
      />
    </template>

    <template #sidebar>
      <UiSidebarLayout v-if="management">
        <AppSidebar
          v-bind="rail"
          @management="toggleManagement"
          @update:collapsed="setRailCollapsed"
        />
        <AdminPanel
          :items="admin"
          :active-id="activeId"
          :user="identity.user"
          :open="managementOpen"
        />
      </UiSidebarLayout>
      <AppSidebar v-else v-bind="rail" @update:collapsed="setRailCollapsed" />
    </template>

    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.fullPath" />
    </RouterView>
  </UiAppLayout>
</template>
