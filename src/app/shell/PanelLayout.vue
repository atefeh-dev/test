<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useNavigation, useProductName, type ResolvedNavItem } from '@/core/module'
import { useSettingsStore } from '@/core/settings/store'
import { UiAppLayout, UiPageNavigation, UiSidebarLayout } from '@/ui'
import AdminPanel from './AdminPanel.vue'
import AppSidebar from './AppSidebar.vue'
import { useActiveNavigation } from './useActiveNavigation'

const MANAGEMENT = 'management'

const settings = useSettingsStore()
const { t } = useI18n()
const productName = useProductName()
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
const activeItem = computed(() =>
  [...main.value, ...admin.value, ...account.value].find((item) => item.id === activeId.value),
)
const pageNavigationItems = computed(() => {
  const item = activeItem.value
  const label = item?.text ?? (item?.label ? t(item.label) : t('page.home'))
  const page = { label, icon: item?.icon ?? 'squares-four', current: true as const }

  if (inAdmin.value)
    return [
      { label: t('nav.administration'), icon: 'gear' as const },
      { label: t('nav.management'), icon: 'squares-four' as const },
      page,
    ]

  if (item?.id.startsWith('record.'))
    return [
      { label: productName.value, icon: 'building-office' as const },
      { label: t('nav.records'), icon: 'database' as const },
      page,
    ]

  return [{ label: productName.value, icon: 'building-office' as const }, page]
})
</script>

<template>
  <UiAppLayout>
    <template #sidebar>
      <UiSidebarLayout v-if="inAdmin">
        <AppSidebar
          :main="main"
          :footer="footer"
          :active-id="railActiveId"
          monochrome-when-collapsed
          :collapsible="false"
          collapsed
        />
        <Transition name="ui-admin-sidebar-panel">
          <AdminPanel :items="admin" :active-id="activeId" />
        </Transition>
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

    <UiPageNavigation
      :items="pageNavigationItems"
      :collapsed="!inAdmin && settings.sidebarCollapsed"
      :expand-label="t('nav.expand_sidebar')"
      :label="t('nav.page_navigation')"
      @toggle="settings.sidebarCollapsed = false"
    />

    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.fullPath" />
    </RouterView>
  </UiAppLayout>
</template>

<style lang="scss">
@layer ui.components {
  .ui-sidebar-layout > .ui-sidebar-panel.ui-admin-sidebar-panel-enter-active,
  .ui-sidebar-layout > .ui-sidebar-panel.ui-admin-sidebar-panel-leave-active {
    overflow: clip;
    transition:
      inline-size 280ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 160ms ease-out;
  }

  .ui-sidebar-layout > .ui-sidebar-panel.ui-admin-sidebar-panel-enter-from,
  .ui-sidebar-layout > .ui-sidebar-panel.ui-admin-sidebar-panel-leave-to {
    inline-size: 0;
    opacity: 0;
  }

  .ui-sidebar-layout > .ui-sidebar-panel.ui-admin-sidebar-panel-enter-to,
  .ui-sidebar-layout > .ui-sidebar-panel.ui-admin-sidebar-panel-leave-from {
    inline-size: var(--ui-layout-submenu-width);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ui-sidebar-layout > .ui-sidebar-panel.ui-admin-sidebar-panel-enter-active,
  .ui-sidebar-layout > .ui-sidebar-panel.ui-admin-sidebar-panel-leave-active {
    transition-duration: 0.01ms;
  }
}
</style>
