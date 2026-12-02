<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { navCaption, useNavigation, useProductName, type ResolvedNavItem } from '@/core/module'
import { useSettingsStore } from '@/core/settings/store'
import { UiAppLayout, UiPageNavigation, UiSidebarLayout, type UiPageNavigationCrumb } from '@/ui'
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

const activeItem = useActiveNavigation([main, admin, account])
const activeId = computed(() => activeItem.value?.id ?? null)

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
const pageNavigationItems = computed<UiPageNavigationCrumb[]>(() => {
  const item = activeItem.value
  const label = item ? navCaption(item, t) : t('page.home')
  const page = { label, icon: item?.icon ?? 'squares-four', current: true }

  if (inAdmin.value)
    return [
      { label: t('nav.administration'), icon: 'gear' },
      { label: t('nav.management'), icon: 'squares-four' },
      page,
    ]

  // The page's section comes from the module that contributed the item; the shell names none.
  const group = item?.group ? [{ label: t(item.group.label), icon: item.group.icon }] : []

  return [{ label: productName.value, icon: 'building-office' }, ...group, page]
})

const sidebar = ref<InstanceType<typeof AppSidebar>>()
const pageNavigation = ref<InstanceType<typeof UiPageNavigation>>()

// The button that was pressed leaves the page, so keyboard focus moves to the one that replaces it.
async function setSidebarCollapsed(collapsed: boolean) {
  settings.sidebarCollapsed = collapsed
  await nextTick()
  ;(collapsed ? pageNavigation : sidebar).value?.focusToggle()
}
</script>

<template>
  <UiAppLayout>
    <template #sidebar>
      <UiSidebarLayout v-if="inAdmin">
        <AppSidebar :main="main" :footer="footer" :active-id="railActiveId" rail />
        <Transition name="ui-sidebar-panel">
          <AdminPanel :items="admin" :active-id="activeId" />
        </Transition>
      </UiSidebarLayout>
      <AppSidebar
        v-else
        ref="sidebar"
        :main="main"
        :footer="footer"
        :active-id="activeId"
        :collapsed="settings.sidebarCollapsed"
        @toggle="setSidebarCollapsed(!settings.sidebarCollapsed)"
      />
    </template>

    <UiPageNavigation
      ref="pageNavigation"
      :items="pageNavigationItems"
      :collapsed="!inAdmin && settings.sidebarCollapsed"
      :expand-label="t('nav.expand_sidebar')"
      :label="t('nav.page_navigation')"
      @toggle="setSidebarCollapsed(false)"
    />

    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.fullPath" />
    </RouterView>
  </UiAppLayout>
</template>
